/**
 * Configuração central do Dojô de Código.
 * Edite este arquivo para atualizar agenda, links, Google Calendar e katas sugeridos
 * sem precisar mexer no HTML ou na lógica da aplicação.
 */
window.DOJO_CONFIG = {
  organization: "dojo-de-codigo",
  timezone: "America/Sao_Paulo",

  // Integração com Google Calendar da comunidade:
  // 1. Crie uma agenda pública no Google Calendar (Configurações > Tornar disponível ao público).
  // 2. Copie o "ID da agenda" (ex.: "abcd1234@group.calendar.google.com") e cole em `calendarId`.
  //    Isso ativa automaticamente o botão "Assinar no Google Calendar" e a aba de visualização do calendário oficial.
  googleCalendar: {
    calendarId: "",
    timezone: "America/Sao_Paulo",
  },

  // Agenda de eventos do Dojô de Código.
  // - Use datas no formato ISO com fuso horário (ex.: "2026-12-10T19:30:00-03:00").
  // - Se um evento ainda estiver "a confirmar" (sem data definida), deixe `start: ""` e preencha `dateLabel`.
  // - O primeiro evento futuro (ou o primeiro da lista) alimenta automaticamente o card "Próximo Encontro".
  events: [
    {
      id: "dojo-001",
      edition: "Dojô #001 · Retomada",
      title: "Encontro de Retomada — Kata de Aquecimento (FizzBuzz)",
      status: "planned", // "confirmed" | "planned"
      start: "", // Ex.: "2026-12-10T19:30:00-03:00"
      durationMinutes: 90,
      dateLabel: "Data a definir",
      timeLabel: "Online · Ao vivo",
      location: "Online (link divulgado no GitHub e YouTube)",
      format: "Randori (Piloto & Copiloto · rodadas de 5 min)",
      language: "Linguagem votada na hora pela turma",
      description:
        "Estamos organizando a retomada oficial dos encontros ao vivo! Acompanhe a organização no GitHub para receber o anúncio da primeira sessão e sugerir katas.",
      registrationUrl: "", // Ex.: "https://forms.gle/seu-formulario"
      registrationLabel: "Inscrever-se no encontro",
      streamUrl: "", // Ex.: "https://youtube.com/@dojo-de-codigo"
    },
    {
      id: "dojo-002",
      edition: "Dojô #002",
      title: "Detector de Palíndromos & Casos de Borda",
      status: "planned",
      start: "", // Ex.: "2026-12-17T19:30:00-03:00"
      durationMinutes: 90,
      dateLabel: "Em breve",
      timeLabel: "Online · Ao vivo",
      location: "Online",
      format: "Randori · TDD com passos de bebê",
      language: "A definir com a comunidade",
      description:
        "Sessão prática explorando normalização de texto, acentuação, Unicode e testes unitários expressivos.",
      registrationUrl: "",
      streamUrl: "",
    },
    {
      id: "dojo-003",
      edition: "Dojô #003",
      title: "Conversor de Números Romanos",
      status: "planned",
      start: "", // Ex.: "2027-01-14T19:30:00-03:00"
      durationMinutes: 90,
      dateLabel: "Em breve",
      timeLabel: "Online · Ao vivo",
      location: "Online",
      format: "Randori · Refatoração guiada",
      language: "A definir com a comunidade",
      description:
        "Um clássico de Coding Dojo para comparar soluções declarativas, tabelas de mapeamento e clareza de código.",
      registrationUrl: "",
      streamUrl: "",
    },
  ],

  // Links oficiais da comunidade (deixe vazio "" para exibir estado "Em breve")
  links: {
    github: "https://github.com/dojo-de-codigo",
    youtube: "",
    form: "",
    community: "", // Ex.: link de convite do Discord ou grupo
  },

  // Katas sugeridos para exibição enquanto a org ainda não possui repositórios `dojo-*`
  starterKatas: [
    {
      code: "dojo-001",
      title: "FizzBuzz",
      level: "Iniciante",
      tags: ["Lógica", "TDD", "Baby Steps"],
      summary:
        "Clássico de aquecimento para praticar ciclos curtos de teste, código mínimo e refatoração em grupo.",
    },
    {
      code: "dojo-002",
      title: "Detector de Palíndromos",
      level: "Iniciante",
      tags: ["Strings", "Unicode", "Testes"],
      summary:
        "Verifique palavras e frases desconsiderando espaços, acentuação e pontuação — ótimo para casos de borda.",
    },
    {
      code: "dojo-003",
      title: "Conversor de Números Romanos",
      level: "Intermediário",
      tags: ["Algoritmos", "Refatoração"],
      summary:
        "Converta inteiros para algarismos romanos e vice-versa explorando tabelas de mapeamento e código limpo.",
    },
    {
      code: "dojo-004",
      title: "Jokenpô & Extensões",
      level: "Iniciante",
      tags: ["Modelagem", "Regras de Negócio"],
      summary:
        "Modele regras de vitória de forma extensível sem uma cascata interminável de ifs.",
    },
  ],

  // Configuração padrão do Timer de Dojo
  timerDefaults: {
    roundMinutes: 5,
    roundSeconds: 0,
    warningSeconds: 30,
    defaultParticipants: ["Ana", "Bruno", "Carla", "Diego"],
  },
};
