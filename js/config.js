/**
 * Configuração central do Dojô de Código.
 * Edite este arquivo para atualizar o próximo encontro, links de redes e katas sugeridos
 * sem precisar mexer no HTML ou na lógica da aplicação.
 */
window.DOJO_CONFIG = {
  organization: "dojo-de-codigo",

  // Próximo encontro: quando marcar uma data, altere `scheduled` para `true` e preencha os campos.
  nextEvent: {
    scheduled: false,
    edition: "Dojô #001 · Retomada",
    title: "Encontro de Retomada — Kata de Aquecimento",
    dateLabel: "Data a definir",
    timeLabel: "Online · Ao vivo",
    format: "Randori (Piloto & Copiloto · rodadas de 5 min)",
    language: "Linguagem votada na hora pela turma",
    description:
      "Estamos organizando a retomada oficial dos encontros ao vivo! Acompanhe a organização no GitHub para receber o anúncio da primeira sessão e sugerir katas.",
    registrationUrl: "", // Ex.: "https://forms.gle/seu-formulario"
    registrationLabel: "Inscrever-se no encontro",
    streamUrl: "", // Ex.: "https://youtube.com/@dojo-de-codigo"
  },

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
    warningSeconds: 30,
    defaultParticipants: ["Ana", "Bruno", "Carla", "Diego"],
  },
};
