// =====================================================================
//  TUDO QUE MUDA NO SITE FICA AQUI. Edite, salve e atualize a página.
//  Os dados vieram dos Canvas da Bianca ("Tabela de serviços" e "Catálogo de cílios"),
//  copiados em 14/12/2026. A cópia completa está em docs/dados-dos-canvas.md.
//  Preço: escreva só o número (120 → "R$ 120"). Para esconder um item, apague a linha.
// =====================================================================
window.STUDIO = {
  nome: "ABCD Estética",
  profissional: "Bianca Cerqueira",
  especialidades: "Esteticista · Lash designer · Brow designer",
  frase: "Beleza natural, leve e com propósito.",          // da bio do Instagram
  bairro: "Engenheiro Goulart · São Paulo, SP",              // da bio do Instagram
  whatsapp: "5511989693281",                                 // só números, com 55 + DDD
  whatsappVisivel: "(11) 98969-3281",
  instagram: "https://www.instagram.com/abcd_estetica",
  instagramUser: "@abcd_estetica",
  tiktok: "https://www.tiktok.com/@abcd_estetica",
  facebook: "https://www.facebook.com/profile.php?id=61572615135714",
  pagamento: ["Cartão", "Pix", "Dinheiro"],

  // AGENDA ONLINE (Nexa). Preenchido: o "Agendar" mostra os horários livres da agenda da
  // Bianca e a cliente pede o horário ali mesmo. Se a agenda não responder, ou o serviço
  // não estiver cadastrado no Nexa, o botão continua abrindo o WhatsApp.
  // No Nexa o serviço precisa ter o nome "Grupo · Item", ex.: "Cílios · Clássico",
  // "Sobrancelhas · Design". Para desligar, troque por: agendaOnline: null,
  agendaOnline: null, _agendaOnlineLocal: { api: "http://localhost:5080/api", endereco: "abcd-estetica" },

  // ------------------------------------------------------------------
  // CÍLIOS (Catálogo de cílios)
  // intensidade: de 1 a 5, como as bolinhas do catálogo (aceita meio: 2.5)
  // manut: [até 15 dias, até 21 dias]. No Canva a 2ª coluna diz "25 dias", mas a regra
  //        da própria Bianca é manutenção em no máximo 21 dias; por isso o site diz 21.
  // As descrições de 3D a 6D eram cópias de outros itens no Canva; foram reescritas
  // pelo que cada número significa (quantidade de fios por leque). Se ela quiser, troque.
  // ------------------------------------------------------------------
  cilios: {
    volumes: [
      { id: "classico", nome: "Clássico", preco: 100, duracao: "2h30", manut: [50, 80], intensidade: 1, foto: "assets/cilios/classico.jpg",
        desc: "Natural e sofisticado! Ideal para quem quer realçar o olhar com leveza e delicadeza, com alongamento dos fios e um olhar natural." },
      { id: "brasileiro", nome: "Brasileiro", preco: 120, duracao: "2h30", manut: [60, 90], intensidade: 2.5, foto: "assets/cilios/brasileiro.jpg",
        desc: "O queridinho! Um olhar natural e curvado na medida certa, realçado com leveza e charme." },
      { id: "hibrido", nome: "Híbrido", preco: 130, duracao: "3h", manut: [70, 100], intensidade: 2, foto: "assets/cilios/hibrido.jpg",
        desc: "A mistura perfeita entre o clássico e o volume! Dá um toque mais cheio e marcante sem perder a naturalidade." },
      { id: "egipcio", nome: "Egípcio", preco: 130, duracao: "2h30", manut: [70, 100], intensidade: 3.5, foto: "assets/cilios/egipcio.jpg",
        desc: "Para quem deseja um olhar marcante, volumoso e envolvente: um olhar poderoso sem perder a elegância." },
      { id: "3d", nome: "Volume 3D", preco: 130, duracao: "2h30", manut: [70, 100], intensidade: 3, foto: "assets/cilios/3d.jpg",
        desc: "Leques de 3 fios bem finos em cada cílio natural. Mais preenchido que o clássico, ainda leve e com cara de natural." },
      { id: "4d", nome: "Volume 4D", preco: 140, duracao: "2h30", manut: [80, 110], intensidade: 4, foto: "assets/cilios/4d.jpg",
        desc: "Leques de 4 fios por cílio: volume visível, raiz mais escura e olhar bem marcado no dia a dia." },
      { id: "5d", nome: "Volume 5D", preco: 150, duracao: "2h30", manut: [80, 110], intensidade: 4.5, foto: "assets/cilios/5d.jpg",
        desc: "Leques de 5 fios por cílio: volume intenso e raiz preenchida, com efeito de delineado." },
      { id: "6d", nome: "Volume 6D", preco: 160, duracao: "2h30", manut: [90, 120], intensidade: 5, foto: "assets/cilios/6d.jpg",
        desc: "Leques de 6 fios por cílio: o volume mais cheio da tabela, para um olhar dramático." },
    ],
    modelos: [
      { id: "fox", nome: "Fox eyes", preco: 150, duracao: "3h", manut: [65, 110], intensidade: 3, foto: "assets/cilios/fox.jpg",
        desc: "O famoso “olhar de raposa”, com alongamento nas laterais para um efeito sensual e lifting natural." },
      { id: "sirena", nome: "Sirena", preco: 140, duracao: "2h30", manut: [65, 110], intensidade: 1.5, foto: "assets/cilios/sirena.jpg",
        desc: "Simula o efeito do delineador gatinho com cílios estrategicamente posicionados. Perfeito para um look sempre impecável!" },
      { id: "molhado", nome: "Molhado", preco: 150, duracao: "3h", manut: [65, 110], intensidade: 2.5, foto: "assets/cilios/molhado.jpg",
        desc: "Para quem busca um olhar sofisticado, com fios mais definidos e efeito de rímel. Destaca os olhos com elegância e leveza!" },
      { id: "wispy", nome: "Wispy", preco: 150, duracao: "3h", manut: [75, 125], intensidade: 2.5, foto: "assets/cilios/wispy.jpg",
        desc: "Um estilo moderno e despojado, com fios de diferentes tamanhos criando um efeito bagunçadinho e super charmoso." },
    ],
    remocao: 25,
    regras: [
      "A manutenção é feita de 15 a 21 dias depois da aplicação e inclui higienização completa e reposição dos fios que caíram.",
      "Para fazer manutenção é preciso ter pelo menos 60% dos fios. Com menos que isso, ou depois de 21 dias, é feita uma nova aplicação completa.",
      "Remoção completa das extensões, com produto específico e sem danificar os seus cílios: R$ 25.",
      "Pacote de manutenções: fechando 3 ou mais, você ganha 5% de desconto e pode parcelar em até 2x sem juros. As manutenções do pacote seguem o mesmo prazo de 15 a 21 dias; a que for perdida não é abatida nem reagendada.",
    ],
    antes: [
      "Venha sem maquiagem nos olhos: sem máscara de cílios, delineador, lápis ou qualquer produto na região.",
      "Tire as lentes de contato antes da aplicação. É obrigatório: elas causam desconforto e irritação.",
      "Tome banho e lave o cabelo antes de vir. As extensões não podem ser molhadas nas primeiras 24 horas.",
      "Não marque com pressa nem logo antes de um compromisso importante. Venha com roupa confortável: você fica deitada cerca de 2 horas.",
      "Evite café, chá preto, energéticos e refrigerante de cola algumas horas antes do horário.",
    ],
    depois: [
      "Não molhe e evite vapor nas primeiras 24 horas.",
      "Não use máscara de cílios nem curvex nas extensões.",
      "Limpe as extensões todo dia, com limpador específico ou sabonete neutro oil-free.",
      "Não esfregue, não puxe e não tente arrancar as extensões.",
      "Evite produtos com óleo perto dos olhos.",
      "Mantenha a manutenção em dia: os fios duram mais e os seus cílios ficam saudáveis.",
    ],
  },

  // ------------------------------------------------------------------
  // TABELA DE SERVIÇOS (Canva "Tabela de serviços")
  // ------------------------------------------------------------------
  servicos: [
    { grupo: "Sobrancelhas", id: "sobrancelhas", itens: [
      { nome: "Design", preco: 35, desc: "Feito na linha ou na cera, com marcação que respeita o formato natural do seu rosto." },
      { nome: "Design com henna", preco: 45, desc: "O combo queridinho: definição e cor para as suas sobrancelhas." },
      { nome: "Henna", preco: 20, desc: "Preenchimento temporário para corrigir falhas e intensificar o olhar." },
      { nome: "Brow lamination", preco: 90, desc: "Fios alinhados para um efeito volumoso e natural. Para quem quer sobrancelhas cheias e bem desenhadas." },
      { nome: "Spa de sobrancelhas", preco: 20, desc: "Esfoliação, hidratação e fortalecimento: nutre os fios e estimula o crescimento." },
      { nome: "Reconstrução", preco: 60, desc: "Microperfurações que estimulam o crescimento dos fios, para sobrancelhas falhadas ou muito finas." },
    ]},
    { grupo: "Unhas", id: "unhas", itens: [
      { nome: "Manicure", preco: 35, desc: "Unhas cutiladas e esmaltadas, com acabamento caprichado." },
      { nome: "Pedicure", preco: 45, desc: "Pés renovados, leves e bem cuidados." },
      { nome: "Cutilagem", preco: 20, desc: "Remove os excessos com cuidado, para unhas mais limpas e delicadas." },
      { nome: "Esmaltação", preco: 20, desc: "Escolha a sua cor favorita e finalize o cuidado." },
      { nome: "Spa de mãos ou pés", preco: 10, desc: "Hidratação e relaxamento para deixar a pele mais macia." },
      { nome: "Alongamento em gel", preco: 100, desc: "Unhas mais longas e resistentes, com acabamento natural." },
      { nome: "Manutenção do alongamento", preco: 70, desc: "Mantém o alongamento bonito e resistente por mais tempo." },
    ]},
    { grupo: "Facial", id: "facial", itens: [
      { nome: "Limpeza de pele", preco: 80, desc: "Remove cravos, células mortas e excesso de oleosidade, para uma pele renovada e macia." },
      { nome: "Detox", preco: 45, desc: "Purifica e revitaliza. Indicado para pele cansada e exposta à poluição." },
      { nome: "Hidratação", preco: 45, desc: "Reposição intensa de água e nutrientes para devolver o viço e a maciez." },
      { nome: "Clareamento", preco: 60, desc: "Ajuda a suavizar manchas, marcas de acne e áreas escurecidas." },
      { nome: "Rejuvenescimento", preco: 60, desc: "Estimula a firmeza, melhora a textura e devolve o aspecto descansado ao rosto." },
      { nome: "Microagulhamento facial", preco: 120, desc: "Microperfurações que estimulam o colágeno e suavizam linhas, cicatrizes e manchas." },
      { nome: "Massagem facial", preco: 60, desc: "Estimula a circulação, melhora a elasticidade e dá um efeito lifting natural." },
    ]},
    { grupo: "Lábios", id: "labios", itens: [
      { nome: "Hidra Lips", preco: 80, desc: "Microperfurações que estimulam o colágeno, suavizam linhas finas e melhoram a textura." },
      { nome: "Hidra Gloss", preco: 100, desc: "Esfoliação, hidratação intensa e ativos como ácido hialurônico e vitaminas." },
      { nome: "Spa labial", preco: 45, desc: "Repõe a umidade e suaviza rachaduras, para uma boca macia." },
    ]},
    { grupo: "Corpo", id: "corpo", itens: [
      { nome: "Massagem relaxante", preco: 80, desc: "Alivia o estresse, as tensões e a dor muscular, e melhora a circulação." },
      { nome: "Microagulhamento corporal", preco: 80, desc: "Para celulite, estrias e textura da pele: estimula colágeno e elastina." },
    ]},
    { grupo: "Epilação na linha", id: "epilacao", itens: [
      { nome: "Área do rosto", preco: 15, desc: "Buço, queixo, costeletas ou testa: você escolhe a área." },
      { nome: "Rosto completo", preco: 100, desc: "O rosto inteiro livre de pelos." },
      { nome: "Barba", preco: 75, desc: "Sem precisar barbear todo dia, com acabamento mais duradouro." },
      { nome: "Axila", preco: 20, desc: "Mais frescor e conforto por mais tempo." },
    ]},
  ],
  pacotes: "Pacotes de 6 sessões ou mais de qualquer serviço (epilação, sobrancelhas, faciais e corporais) têm 5% de desconto e podem ser parcelados em até 3x sem juros.",

  // ------------------------------------------------------------------
  // CLUBE DA BELEZA (planos mensais)
  // ------------------------------------------------------------------
  clube: {
    planos: [
      { letra: "E", nome: "Essencial", preco: 110, desc: "Um cuidado rápido para manter os detalhes sempre alinhados.",
        inclui: ["2 designs de sobrancelhas", "1 manicure", "1 epilação"] },
      { letra: "A", nome: "Autocuidado", preco: 135, desc: "Unhas e sobrancelhas sempre em dia, com naturalidade.",
        inclui: ["2 designs de sobrancelhas", "2 manicures", "1 pedicure"] },
      { letra: "B", nome: "Beleza do olhar", preco: 150, destaque: true, desc: "O queridinho: olhar marcante e bem cuidado o mês inteiro.",
        inclui: ["2 manutenções de cílios", "2 designs de sobrancelhas"] },
      { letra: "C", nome: "Charmosa", preco: 180, desc: "Olhar e unhas em equilíbrio, para se sentir arrumada todos os dias.",
        inclui: ["2 manutenções de cílios", "2 designs de sobrancelhas", "2 manicures", "1 spa labial"] },
      { letra: "D", nome: "Divina", preco: 225, desc: "O plano completo, com um cuidado extra à sua escolha todo mês.",
        inclui: ["2 manutenções de cílios", "2 designs de sobrancelhas", "2 manicures", "1 serviço à sua escolha"] },
    ],
    regras: [
      "Os planos são mensais, com pagamento antecipado.",
      "Os serviços são usados dentro do mês e não acumulam para o mês seguinte.",
      "As manutenções de cílios seguem o prazo de 15 a 21 dias. Passou disso, é feita uma nova aplicação e você paga a diferença.",
      "Quem é do clube tem prioridade na agenda.",
      "Para remarcar, avise com pelo menos 24 horas de antecedência. Falta sem aviso faz perder o atendimento do mês.",
      "Com o pagamento atrasado, os benefícios ficam suspensos até a regularização.",
    ],
  },

  // Depoimentos REAIS de clientes (copie do Instagram/WhatsApp, com autorização).
  // Enquanto a lista estiver vazia, a seção não aparece.
  depoimentos: [
    // { texto: "Amei meus cílios, ficaram super naturais!", nome: "Ana" },
  ],

  duvidas: [
    { p: "Preciso agendar ou posso ir direto?", r: "Os dois. Você pode marcar pelo WhatsApp ou pelo direct do Instagram, dizendo o serviço e o melhor dia, ou passar no espaço e ser atendida na hora." },
    { p: "Quais as formas de pagamento?", r: "Cartão, Pix ou dinheiro. Os pacotes de serviços podem ser parcelados em até 3x sem juros, e o pacote de manutenções de cílios em até 2x." },
    { p: "Quanto tempo leva a aplicação de cílios?", r: "De 2h30 a 3h, dependendo do volume ou do modelo. Você fica deitada durante o procedimento, então venha sem pressa." },
    { p: "Qual volume de cílios escolher?", r: "Depende do efeito que você quer e de como estão os seus fios. Na avaliação a Bianca confere se os seus cílios naturais aguentam o volume escolhido, para não danificá-los." },
    { p: "Preciso remarcar. Como faço?", r: "Avise com pelo menos 24 horas de antecedência pelo WhatsApp." },
  ],
};
