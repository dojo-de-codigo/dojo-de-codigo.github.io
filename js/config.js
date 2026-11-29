/**
 * Configuração central do Dojô de Código.
 *
 * INTEGRAÇÃO COM GOOGLE AGENDA (recomendado — zero manutenção no código!):
 * 1. Abra a conta Gmail do Dojô no Google Calendar > Configurações da agenda >
 *    "Autorizações de acesso para eventos" > marque "Disponibilizar ao público".
 * 2. Em "Integrar agenda", copie o "ID da agenda" (normalmente o próprio e-mail do Gmail
 *    ou um ID no formato `...@group.calendar.google.com`) e cole em `googleCalendar.calendarId`.
 *    -> Só com isso o site já exibe a agenda oficial ao vivo + botão "Assinar no Google Calendar"!
 * 3. (Opcional) Se quiser também preencher automaticamente o card "Próximo Encontro" e o
 *    calendário nativo roxo/limão direto da Google Calendar API, informe `googleCalendar.apiKey`
 *    (chave de API gratuita do Google Cloud restrita ao domínio `dojo-de-codigo.github.io`).
 */
window.DOJO_CONFIG = {
  organization: "dojo-de-codigo",
  timezone: "America/Sao_Paulo",

  googleCalendar: {
    calendarId:
      "abba92b627888803af41bec5652559cef1adc479e9cf94b6386520ad3164ffe6@group.calendar.google.com",
    apiKey: "", // Opcional: chave pública restrita ao domínio dojo-de-codigo.github.io
    timezone: "America/Sao_Paulo",
    embedMode: "MONTH", // "MONTH" | "AGENDA" | "WEEK"
  },

  // Links oficiais da comunidade (deixe vazio "" para exibir estado "Em breve")
  links: {
    github: "https://github.com/dojo-de-codigo",
    youtube: "",
    form: "https://docs.google.com/forms/d/e/1FAIpQLSdqgbpG34hdU0JmzkufgAgJi7sGYoXqKi2VzHzV-5Q7ZbJpgQ/viewform",
    community: "", // Ex.: link de convite do Discord ou grupo
  },

  // Eventos fallback (usados apenas se `googleCalendar.calendarId` ainda estiver vazio)
  events: [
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
        "Estamos organizando a retomada oficial dos encontros ao vivo! Assim que conectarmos a agenda do Google Calendar da comunidade, todas as datas aparecerão automaticamente aqui.",
      registrationUrl: "",
      registrationLabel: "Inscrever-se no encontro",
      streamUrl: "",
    },
  ],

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

  // Configuração padrão da página dedicada /timer/
  timerDefaults: {
    roundMinutes: 5,
    roundSeconds: 0,
    warningSeconds: 30,
    defaultParticipants: ["Ana", "Bruno", "Carla", "Diego"],
  },
};
