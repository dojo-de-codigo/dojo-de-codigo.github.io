/**
 * Configuração central do Dojô de Código.
 * Único arquivo que precisa ser editado para alterar links, agenda ou padrões do site.
 */
export const SITE_CONFIG = Object.freeze({
  organization: "dojo-de-codigo",
  organizer: {
    name: "Gabriel Gomes",
    github: "https://github.com/gfgomes",
    handle: "@gfgomes",
  },
  timezone: "America/Sao_Paulo",
  ignoredRepositories: [".github", "dojo-de-codigo.github.io", "dojo-template"],

  googleCalendar: {
    calendarId:
      "abba92b627888803af41bec5652559cef1adc479e9cf94b6386520ad3164ffe6@group.calendar.google.com",
    apiKey: "", // Opcional: chave pública restrita ao domínio dojo-de-codigo.github.io
    timezone: "America/Sao_Paulo",
    embedMode: "MONTH", // "MONTH" | "AGENDA" | "WEEK"
    accentColor: "#9E12C6",
  },

  links: {
    github: "https://github.com/dojo-de-codigo",
    template: "https://github.com/dojo-de-codigo/dojo-template",
    youtube: "",
    form: "https://forms.gle/S4WWQpSMgUM35o6h6",
    feedback: "", // Cole aqui a URL curta do formulário de feedback (forms.gle/...)
    community: "",
  },

  // Eventos fallback (usados somente se googleCalendar.calendarId estiver vazio)
  fallbackEvents: [
    {
      id: "dojo-001",
      edition: "Dojô #001 · Retomada",
      title: "Encontro de Retomada — Kata de Aquecimento (FizzBuzz)",
      status: "planned",
      start: "",
      durationMinutes: 90,
      dateLabel: "Data a definir",
      timeLabel: "Online · Ao vivo",
      location: "Online",
      format: "Randori (Piloto & Copiloto · rodadas de 5 min)",
      language: "Linguagem votada na hora pela turma",
      description:
        "Estamos organizando a retomada oficial dos encontros ao vivo! Acompanhe a agenda do Google Calendar e o GitHub da comunidade.",
      registrationUrl: "",
      registrationLabel: "Inscrever-se no encontro",
      streamUrl: "",
    },
  ],

  // Katas sugeridos enquanto não houver repositórios de desafios na organização
  starterKatas: [
    {
      code: "dojo-001",
      title: "FizzBuzz",
      level: "Aquecimento",
      tags: ["Lógica", "TDD", "Passos simples"],
      summary:
        "Clássico de aquecimento para praticar testes pequenos e lógica básica sem pressão.",
    },
    {
      code: "dojo-002",
      title: "Detector de Palíndromos",
      level: "Aquecimento",
      tags: ["Strings", "Testes"],
      summary:
        "Descubra se palavras e frases são iguais lidas de trás pra frente, como 'ovo' e 'arara'.",
    },
    {
      code: "dojo-003",
      title: "Jokenpô (Pedra, Papel e Tesoura)",
      level: "Fácil",
      tags: ["Condicionais", "Código limpo"],
      summary:
        "Decida quem vence cada jogada de um jeito simples, claro e divertido de testar em grupo.",
    },
    {
      code: "dojo-004",
      title: "Validador de Senha Simples",
      level: "Fácil",
      tags: ["Regras", "Dia a dia"],
      summary:
        "Confira regras básicas de senha como tamanho mínimo, letra maiúscula e número.",
    },
  ],

  timerDefaults: {
    roundMinutes: 5,
    roundSeconds: 0,
    warningSeconds: 30,
    minSeconds: 5,
    maxSeconds: 120 * 60,
    defaultParticipants: ["Ana", "Bruno", "Carla", "Diego"],
  },
});
