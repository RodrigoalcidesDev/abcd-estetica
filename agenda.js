// Agenda online: agendamento em 3 passos (serviço → dia e horário → seus dados),
// ligado à agenda da Bianca no Nexa. Pensado primeiro para o celular.
// Se a agenda não estiver configurada ou não responder, nada muda e os botões
// continuam abrindo o WhatsApp.
(function () {
  "use strict";
  const S = window.STUDIO;
  const cfg = S && S.agendaOnline;
  if (!cfg || !cfg.api || !cfg.endereco || !window.fetch || !window.HTMLDialogElement) return;

  const BASE = cfg.api.replace(/\/+$/, "") + "/public/" + encodeURIComponent(cfg.endereco);
  const FUSO = "America/Sao_Paulo";
  const DIAS = 21;
  const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const reais = (n) => "R$ " + Number(n).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const zap = (msg) => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg);
  const fmt = (op) => new Intl.DateTimeFormat("pt-BR", Object.assign({ timeZone: FUSO }, op));
  const fSemana = fmt({ weekday: "short" });
  const fDia = fmt({ day: "numeric" });
  const fMes = fmt({ month: "short" });
  const fLongo = fmt({ weekday: "long", day: "numeric", month: "long" });
  const fHora = fmt({ hour: "2-digit", minute: "2-digit" });
  const fHoraNum = fmt({ hour: "numeric", hourCycle: "h23" });
  const chaveDia = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(d); // AAAA-MM-DD
  const limpo = (t) => t.replace(".", "");
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  function duracao(min) {
    const h = Math.floor(min / 60), m = min % 60;
    return h ? h + "h" + (m ? String(m).padStart(2, "0") : "") : m + " min";
  }
  const fim = (inicio, min) => new Date(inicio.getTime() + min * 60000);
  const faixa = (inicio, min) => fHora.format(inicio) + " às " + fHora.format(fim(inicio, min));

  function el(tag, cls, texto) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function botao(cls, texto, acao) {
    const b = el("button", cls, texto);
    b.type = "button";
    if (acao) b.addEventListener("click", acao);
    return b;
  }
  function pedir(caminho, op) {
    return fetch(BASE + caminho, op).then((r) =>
      r.json().catch(() => ({})).then((corpo) => (r.ok ? corpo : Promise.reject({ status: r.status, corpo })))
    );
  }

  // ------------------------------------------------------------ catálogo
  // A ordem, os grupos e as descrições vêm do config.js do site; o Nexa diz o que
  // está disponível, com id, preço e duração. Nome no Nexa: "Grupo · Item".
  let grupos = null; // [{ nome, itens: [{ id, nome, grupo, chave, preco, minutos, desc }] }]
  let porChave = null;

  const timeout = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined;
  pedir("/services", { signal: timeout })
    .then((c) => {
      const nexa = new Map(c.services.map((s) => [norm(s.name), s]));
      const fontes = [{ nome: "Cílios", itens: [...(S.cilios.volumes || []), ...(S.cilios.modelos || [])] }]
        .concat((S.servicos || []).map((g) => ({ nome: g.grupo, itens: g.itens })));
      porChave = new Map();
      grupos = fontes.map((g) => ({
        nome: g.nome,
        itens: g.itens.map((i) => {
          const chave = g.nome + " · " + i.nome;
          const s = nexa.get(norm(chave));
          if (!s) return null;
          const item = { id: s.id, nome: i.nome, grupo: g.nome, chave, preco: s.price, minutos: s.durationMinutes, desc: i.desc };
          porChave.set(norm(chave), item);
          return item;
        }).filter(Boolean),
      })).filter((g) => g.itens.length);
      if (!grupos.length) return;
      document.querySelectorAll("[data-agendar]").forEach((a) => {
        if (a.dataset.agendar) a.textContent = a.dataset.agendar;
      });
    })
    .catch(() => {});

  document.addEventListener("click", (e) => {
    if (!grupos || !grupos.length || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = e.target.closest && e.target.closest("a[data-servico], a[data-agendar]");
    if (!a) return;
    if (a.hasAttribute("data-agendar")) {
      e.preventDefault();
      abrir(null, a.href);
      return;
    }
    const item = porChave.get(norm(a.dataset.servico));
    if (!item) return;
    e.preventDefault();
    abrir(item, a.href);
  });

  // ------------------------------------------------------------ horários livres
  const cacheDias = new Map(); // id do serviço → Promise<[{ chave, horas: Date[] }] | null>

  function diasLivres(item) {
    if (cacheDias.has(item.id)) return cacheDias.get(item.id);
    const hoje = Date.now();
    const chaves = [];
    for (let i = 0; i < DIAS; i++) chaves.push(chaveDia(new Date(hoje + i * 864e5)));
    const p = Promise.all(chaves.map((d) =>
      pedir("/slots?serviceId=" + item.id + "&date=" + d).then((r) => r.slots).catch(() => null)
    )).then((listas) => {
      if (listas.every((l) => l === null)) { cacheDias.delete(item.id); return null; }
      return chaves
        .map((d, i) => ({ chave: d, horas: (listas[i] || []).map((t) => new Date(t)) }))
        .filter((d) => d.horas.length);
    });
    cacheDias.set(item.id, p);
    return p;
  }

  // ------------------------------------------------------------ janela
  const dlg = el("dialog", "agenda");
  dlg.setAttribute("aria-labelledby", "agenda-titulo");
  document.body.appendChild(dlg);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => document.documentElement.classList.remove("agenda-aberta"));

  let st = null;

  function abrir(item, linkZap) {
    st = { passo: 1, item: null, grupo: grupos[0].nome, linkZap, dias: undefined, dia: null, hora: null, nome: "", tel: "", obs: "" };
    if (item) escolherServico(item);
    else desenhar();
    document.documentElement.classList.add("agenda-aberta");
    dlg.showModal();
  }

  function escolherServico(item) {
    st.item = item;
    st.grupo = item.grupo;
    st.passo = 2;
    st.dias = undefined;
    st.dia = null;
    st.hora = null;
    st.aviso = null;
    const pedido = st;
    diasLivres(item).then((dias) => {
      if (st !== pedido || st.item !== item) return;
      st.dias = dias;
      st.dia = dias && dias[0] ? dias[0] : null;
      desenhar();
    });
    desenhar();
  }

  function irPara(passo) {
    st.passo = passo;
    desenhar();
  }

  const TITULOS = { 1: "Escolha o serviço", 2: "Escolha o dia e o horário", 3: "Seus dados", 4: "Pedido enviado" };

  function desenhar() {
    dlg.replaceChildren();
    const topo = el("header", "agenda-topo");
    const voltar = st.passo > 1 && st.passo < 4
      ? botao("agenda-icone", "‹", () => irPara(st.passo - 1))
      : el("span", "agenda-icone-vazio");
    if (voltar.tagName === "BUTTON") voltar.setAttribute("aria-label", "Voltar");
    const meio = el("div", "agenda-topo-meio");
    if (st.passo < 4) meio.appendChild(el("p", "agenda-passo", "Passo " + st.passo + " de 3"));
    const h = el("h2", null, TITULOS[st.passo]);
    h.id = "agenda-titulo";
    meio.appendChild(h);
    const fechar = botao("agenda-icone", "×", () => dlg.close());
    fechar.setAttribute("aria-label", "Fechar");
    topo.append(voltar, meio, fechar);

    const corpo = el("div", "agenda-corpo");
    const rodape = el("footer", "agenda-rodape");
    dlg.append(topo, corpo, rodape);

    if (st.passo === 1) passoServico(corpo, rodape);
    else if (st.passo === 2) passoHorario(corpo, rodape);
    else if (st.passo === 3) passoDados(corpo, rodape);
    else passoFeito(corpo, rodape);
  }

  // ---- passo 1: serviço
  function passoServico(corpo, rodape) {
    const abas = el("div", "agenda-abas");
    abas.setAttribute("role", "tablist");
    for (const g of grupos) {
      const b = botao("agenda-aba", g.nome, () => { st.grupo = g.nome; desenhar(); });
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(g.nome === st.grupo));
      abas.appendChild(b);
    }
    corpo.appendChild(abas);

    const grupo = grupos.find((g) => g.nome === st.grupo) || grupos[0];
    const lista = el("ul", "agenda-servicos");
    for (const i of grupo.itens) {
      const li = el("li");
      const b = botao("agenda-servico", null, () => escolherServico(i));
      if (st.item && st.item.id === i.id) b.setAttribute("aria-current", "true");
      const linha = el("span", "agenda-servico-linha");
      linha.append(el("span", "agenda-servico-nome", i.nome), el("span", "agenda-servico-preco", reais(i.preco)));
      b.append(linha, el("span", "agenda-servico-tempo", "Duração: " + duracao(i.minutos)));
      li.appendChild(b);
      lista.appendChild(li);
    }
    corpo.appendChild(lista);
    rodape.appendChild(linkZap("Prefiro combinar pelo WhatsApp"));
    requestAnimationFrame(() => {
      const atual = abas.querySelector('[aria-selected="true"]');
      if (atual) atual.scrollIntoView({ inline: "center", block: "nearest" });
    });
  }

  function resumoServico() {
    const r = el("div", "agenda-resumo");
    const txt = el("div");
    txt.append(el("p", "agenda-resumo-nome", st.item.grupo === "Cílios" ? "Cílios · " + st.item.nome : st.item.nome),
      el("p", "agenda-resumo-info", duracao(st.item.minutos) + " · " + reais(st.item.preco)));
    r.append(txt, botao("agenda-trocar", "Trocar", () => irPara(1)));
    return r;
  }

  // ---- passo 2: dia e horário
  function passoHorario(corpo, rodape) {
    corpo.appendChild(resumoServico());

    if (st.dias === undefined) {
      corpo.appendChild(el("p", "agenda-msg", "Buscando horários livres…"));
      rodape.appendChild(linkZap("Prefiro combinar pelo WhatsApp"));
      return;
    }
    if (st.dias === null) {
      corpo.appendChild(el("p", "agenda-msg", "Não foi possível carregar a agenda agora."));
      rodape.appendChild(linkZap("Agendar pelo WhatsApp", true));
      return;
    }
    if (!st.dias.length) {
      corpo.appendChild(el("p", "agenda-msg", "Sem horários livres para este serviço nas próximas semanas."));
      rodape.appendChild(linkZap("Combinar pelo WhatsApp", true));
      return;
    }

    if (st.aviso) {
      const av = el("p", "agenda-aviso", st.aviso);
      av.setAttribute("role", "alert");
      corpo.appendChild(av);
    }

    corpo.appendChild(el("h3", "agenda-rotulo", "Dia"));
    const dias = el("div", "agenda-dias");
    for (const d of st.dias) {
      const b = botao("agenda-dia", null, () => { st.dia = d; st.hora = null; desenhar(); });
      b.setAttribute("aria-pressed", String(d === st.dia));
      const n = d.horas.length;
      b.append(el("span", "agenda-dia-semana", limpo(fSemana.format(d.horas[0]))),
        el("span", "agenda-dia-num", fDia.format(d.horas[0])),
        el("span", "agenda-dia-mes", limpo(fMes.format(d.horas[0]))));
      b.setAttribute("aria-label", fLongo.format(d.horas[0]) + ", " + n + (n === 1 ? " horário livre" : " horários livres"));
      dias.appendChild(b);
    }
    corpo.appendChild(dias);

    corpo.appendChild(el("h3", "agenda-rotulo", maiuscula(fLongo.format(st.dia.horas[0]))));
    const periodos = [["Manhã", (h) => h < 12], ["Tarde", (h) => h >= 12 && h < 18], ["Noite", (h) => h >= 18]];
    for (const [nome, cabe] of periodos) {
      const horas = st.dia.horas.filter((t) => cabe(Number(fHoraNum.format(t))));
      if (!horas.length) continue;
      corpo.appendChild(el("p", "agenda-periodo", nome));
      const grade = el("div", "agenda-horas");
      for (const t of horas) {
        const b = botao("agenda-hora", null, () => { st.hora = t; st.aviso = null; desenhar(); });
        b.append(el("span", "agenda-hora-inicio", fHora.format(t)), el("span", "agenda-hora-fim", "até " + fHora.format(fim(t, st.item.minutos))));
        b.setAttribute("aria-label", faixa(t, st.item.minutos));
        b.setAttribute("aria-pressed", String(!!st.hora && t.getTime() === st.hora.getTime()));
        grade.appendChild(b);
      }
      corpo.appendChild(grade);
    }

    const seguir = botao("btn agenda-seguir", st.hora ? "Continuar · " + faixa(st.hora, st.item.minutos) : "Escolha um horário", () => irPara(3));
    seguir.disabled = !st.hora;
    rodape.appendChild(seguir);

    requestAnimationFrame(() => {
      const d = dias.querySelector('[aria-pressed="true"]');
      if (d) d.scrollIntoView({ inline: "nearest", block: "nearest" });
      const h = corpo.querySelector('.agenda-hora[aria-pressed="true"]');
      if (h) h.scrollIntoView({ block: "nearest" });
    });
  }

  // ---- passo 3: dados
  function campo(id, rotulo, tipo, extra) {
    const w = el("div", "agenda-campo");
    const l = el("label", null, rotulo);
    l.htmlFor = id;
    const i = el(tipo === "textarea" ? "textarea" : "input");
    i.id = id;
    if (tipo !== "textarea") i.type = tipo;
    Object.assign(i, extra || {});
    w.append(l, i);
    return w;
  }

  function mascaraTel(v) {
    const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function passoDados(corpo, rodape) {
    const r = el("dl", "agenda-confirma");
    const linha = (t, v) => { const d = el("div"); d.append(el("dt", null, t), el("dd", null, v)); r.appendChild(d); };
    linha("Serviço", (st.item.grupo === "Cílios" ? "Cílios · " : "") + st.item.nome);
    linha("Dia", maiuscula(fLongo.format(st.hora)));
    linha("Horário", faixa(st.hora, st.item.minutos) + " (" + duracao(st.item.minutos) + ")");
    linha("Valor", reais(st.item.preco));
    corpo.appendChild(r);

    const f = el("form", "agenda-form");
    f.id = "agenda-form";
    f.noValidate = true;
    const nome = campo("agenda-nome", "Seu nome", "text", { autocomplete: "name", maxLength: 120, value: st.nome, enterKeyHint: "next" });
    const tel = campo("agenda-zap", "Seu WhatsApp", "tel", { autocomplete: "tel", inputMode: "tel", placeholder: "(11) 90000-0000", value: st.tel, enterKeyHint: "next" });
    const obs = campo("agenda-obs", "Observação (opcional)", "textarea", { maxLength: 400, rows: 2, value: st.obs });
    tel.querySelector("input").addEventListener("input", (e) => { e.target.value = mascaraTel(e.target.value); });
    const msg = el("p", "agenda-aviso");
    msg.setAttribute("role", "alert");
    f.append(nome, tel, obs, msg);
    corpo.appendChild(f);

    const enviar = el("button", "btn agenda-seguir", "Confirmar agendamento");
    enviar.type = "submit";
    enviar.setAttribute("form", "agenda-form");
    rodape.appendChild(enviar);

    f.addEventListener("submit", (e) => {
      e.preventDefault();
      st.nome = f.querySelector("#agenda-nome").value.trim();
      st.tel = f.querySelector("#agenda-zap").value.trim();
      st.obs = f.querySelector("#agenda-obs").value.trim();
      if (st.nome.length < 2) { msg.textContent = "Informe o seu nome."; f.querySelector("#agenda-nome").focus(); return; }
      if (st.tel.replace(/\D/g, "").length < 10) { msg.textContent = "Informe o WhatsApp com DDD."; f.querySelector("#agenda-zap").focus(); return; }
      msg.textContent = "";
      enviar.disabled = true;
      enviar.textContent = "Enviando…";
      pedir("/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId: st.item.id, startAt: st.hora.toISOString(), name: st.nome, phone: st.tel, notes: st.obs || null }),
      }).then(() => {
        cacheDias.delete(st.item.id);
        irPara(4);
      }).catch((err) => {
        enviar.disabled = false;
        enviar.textContent = "Confirmar agendamento";
        if (err && err.status === 409) {
          cacheDias.delete(st.item.id);
          const item = st.item;
          escolherServico(item);
          st.aviso = "Esse horário acabou de ser ocupado. Escolha outro, por favor.";
          desenhar();
        } else if (err && err.status === 400) {
          const erros = err.corpo && err.corpo.errors;
          msg.textContent = erros ? Object.values(erros).flat()[0] : "Confira os dados e tente de novo.";
        } else if (err && err.status === 429) {
          msg.textContent = "Muitas tentativas seguidas. Tente de novo em alguns minutos ou chame no WhatsApp.";
        } else {
          msg.textContent = "Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.";
        }
      });
    });
    if (!st.nome) requestAnimationFrame(() => f.querySelector("#agenda-nome").focus());
  }

  // ---- passo 4: pronto
  function passoFeito(corpo, rodape) {
    const nomeServico = (st.item.grupo === "Cílios" ? "cílios " : "") + st.item.nome;
    const ok1 = el("div", "agenda-check", "✓");
    ok1.setAttribute("aria-hidden", "true");
    corpo.append(
      ok1,
      el("p", "agenda-feito-titulo", maiuscula(fLongo.format(st.hora))),
      el("p", "agenda-feito-hora", faixa(st.hora, st.item.minutos)),
      el("p", "agenda-feito-servico", (st.item.grupo === "Cílios" ? "Cílios · " : "") + st.item.nome + " · " + reais(st.item.preco)),
      el("p", null, "A Bianca confirma o seu horário pelo WhatsApp."),
    );
    const ok = el("a", "btn agenda-seguir", "Falar com a Bianca no WhatsApp");
    ok.href = zap("Olá, Bianca! Acabei de agendar " + nomeServico + " para " + fLongo.format(st.hora) +
      ", das " + faixa(st.hora, st.item.minutos) + ". Meu nome é " + st.nome + ".");
    ok.target = "_blank";
    ok.rel = "noopener";
    rodape.appendChild(ok);
  }

  function linkZap(texto, principal) {
    const z = el("a", principal ? "btn agenda-seguir" : "agenda-zap", texto);
    z.href = st.linkZap || zap("Olá, Bianca! Vim pelo site e quero agendar um horário.");
    z.target = "_blank";
    z.rel = "noopener";
    return z;
  }
})();
