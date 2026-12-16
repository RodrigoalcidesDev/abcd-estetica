(function () {
  "use strict";
  const S = window.STUDIO;
  const $ = (sel) => document.querySelector(sel);
  const zap = (msg) => "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg);
  const reais = (n) => "R$ " + n;

  // Cria um elemento com classe e texto (o texto nunca vira HTML).
  function el(tag, cls, texto) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function linkZap(a, msg) {
    a.href = zap(msg);
    a.target = "_blank";
    a.rel = "noopener";
  }

  // ---------------------------------------------------------------- campos simples
  document.querySelectorAll("[data-campo]").forEach((e) => {
    const v = S[e.dataset.campo];
    if (v) e.textContent = v; else e.hidden = true;
  });
  document.querySelectorAll("[data-lista]").forEach((e) => {
    const v = S[e.dataset.lista];
    e.textContent = Array.isArray(v) ? v.join(", ").replace(/, ([^,]*)$/, " ou $1") : "";
  });
  document.querySelectorAll("[data-link]").forEach((e) => {
    const v = S[e.dataset.link];
    if (v) e.href = v; else e.hidden = true;
  });

  function listar(ul, itens) {
    if (!ul) return;
    for (const t of itens || []) ul.appendChild(el("li", null, t));
  }

  // ================================================================ CÍLIOS
  function bolinhas(n) {
    const box = el("span", "bolinhas");
    box.setAttribute("aria-hidden", "true");
    for (let i = 1; i <= 5; i++) {
      const b = el("i");
      if (n >= i) b.className = "cheia";
      else if (n >= i - 0.5) b.className = "meia";
      box.appendChild(b);
    }
    return box;
  }

  function cardCilios(c, tipo) {
    const art = el("article", "card");
    const img = el("img");
    img.src = c.foto;
    img.alt = `Extensão de cílios ${c.nome} feita pela Bianca`;
    img.width = 600; img.height = 600;
    img.loading = "lazy"; img.decoding = "async";
    art.appendChild(img);

    const corpo = el("div", "card-corpo");
    const topo = el("div", "card-topo");
    topo.append(el("h3", null, c.nome), el("span", "preco", reais(c.preco)));
    corpo.appendChild(topo);

    const intens = el("p", "intens");
    intens.append(bolinhas(c.intensidade), el("span", null, `Intensidade ${String(c.intensidade).replace(".", ",")} de 5`));
    corpo.appendChild(intens);

    corpo.appendChild(el("p", "desc", c.desc));

    const meta = el("p", "meta");
    meta.innerHTML = "Aplicação: <b></b><br>Manutenção: <b></b> até 15 dias · <b></b> até 21 dias";
    const bs = meta.querySelectorAll("b");
    bs[0].textContent = c.duracao;
    bs[1].textContent = reais(c.manut[0]);
    bs[2].textContent = reais(c.manut[1]);
    corpo.appendChild(meta);

    const a = el("a", "agendar", "Agendar este →");
    const nome = tipo === "modelos" ? `o modelo ${c.nome}` : (c.nome.startsWith("Volume") ? "o v" + c.nome.slice(1) : `o volume ${c.nome}`);
    linkZap(a, `Olá, Bianca! Vi no site e quero fazer extensão de cílios: ${nome} (${reais(c.preco)}). Quais horários você tem?`);
    a.dataset.servico = "Cílios · " + c.nome;
    corpo.appendChild(a);

    art.appendChild(corpo);
    return art;
  }

  (function iniciarCilios() {
    const C = S.cilios;
    if (!C) return;
    for (const tipo of ["volumes", "modelos"]) {
      const box = $("#lista-" + tipo);
      for (const c of C[tipo] || []) box.appendChild(cardCilios(c, tipo));
      const aba = $("#aba-" + tipo);
      if (aba) aba.querySelector("small").textContent = (C[tipo] || []).length;
    }
    listar($("#regras-cilios"), C.regras);
    listar($("#antes-cilios"), C.antes);
    listar($("#depois-cilios"), C.depois);

    const abas = document.querySelectorAll('.abas [role="tab"]');
    abas.forEach((aba) => {
      aba.addEventListener("click", () => {
        abas.forEach((x) => {
          const ativa = x === aba;
          x.setAttribute("aria-selected", String(ativa));
          x.tabIndex = ativa ? 0 : -1;
          document.getElementById(x.getAttribute("aria-controls")).hidden = !ativa;
        });
      });
      aba.addEventListener("keydown", (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        const lista = [...abas];
        const prox = lista[(lista.indexOf(aba) + (ev.key === "ArrowRight" ? 1 : -1) + lista.length) % lista.length];
        prox.click(); prox.focus();
      });
    });
  })();

  // ================================================================ SERVIÇOS
  (function iniciarServicos() {
    const tabela = $("#tabela-servicos");
    const atalhos = $("#atalhos-servicos");
    for (const g of S.servicos || []) {
      const grupo = el("div", "grupo");
      grupo.id = "s-" + g.id;
      grupo.appendChild(el("h3", null, g.grupo));
      const ul = el("ul");
      for (const s of g.itens) {
        const li = el("li");
        const a = el("a", "item");
        const linha = el("span", "item-linha");
        linha.append(el("span", "item-nome", s.nome), el("span", "preco", reais(s.preco)));
        a.append(linha, el("span", "item-desc", s.desc));
        linkZap(a, `Olá, Bianca! Vi no site e quero agendar: ${s.nome} (${g.grupo.toLowerCase()}, ${reais(s.preco)}). Quais horários você tem?`);
        a.dataset.servico = g.grupo + " · " + s.nome;
        li.appendChild(a);
        ul.appendChild(li);
      }
      grupo.appendChild(ul);
      tabela.appendChild(grupo);

      const at = el("a", null, g.grupo);
      at.href = "#s-" + g.id;
      atalhos.appendChild(at);
    }
    // Cílios também aparece nos atalhos, levando ao catálogo.
    const at = el("a", null, "Cílios");
    at.href = "#cilios";
    atalhos.prepend(at);
  })();

  // ================================================================ CLUBE
  (function iniciarClube() {
    const box = $("#lista-planos");
    if (!S.clube || !box) return;
    for (const p of S.clube.planos) {
      const art = el("article", "plano" + (p.destaque ? " destaque" : ""));
      if (p.destaque) art.appendChild(el("span", "selo", "O queridinho"));
      art.appendChild(el("h3", null, p.nome));
      const v = el("p", "valor", reais(p.preco));
      v.appendChild(el("small", null, " por mês"));
      art.appendChild(v);
      art.appendChild(el("p", null, p.desc));
      const ul = el("ul");
      for (const i of p.inclui) ul.appendChild(el("li", null, i));
      art.appendChild(ul);
      const a = el("a", "agendar", "Quero este plano →");
      linkZap(a, `Olá, Bianca! Vi no site e quero saber do plano ${p.nome} do Clube da Beleza (${reais(p.preco)} por mês).`);
      art.appendChild(a);
      box.appendChild(art);
    }
    listar($("#regras-clube"), S.clube.regras);
  })();

  // ================================================================ DEPOIMENTOS E DÚVIDAS
  if (S.depoimentos && S.depoimentos.length) {
    const box = $("#lista-depoimentos");
    for (const d of S.depoimentos) {
      const q = el("blockquote");
      q.append(el("p", null, "“" + d.texto + "”"), el("cite", null, d.nome));
      box.appendChild(q);
    }
    $("#depoimentos").hidden = false;
  }

  const faq = $("#lista-duvidas");
  for (const d of S.duvidas || []) {
    const det = el("details");
    det.append(el("summary", null, d.p), el("p", null, d.r));
    faq.appendChild(det);
  }

  // ================================================================ WHATSAPP
  document.querySelectorAll("[data-zap]").forEach((a) => linkZap(a, a.dataset.zap));
})();
