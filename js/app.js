(() => {
  const config = window.DOJO_CONFIG || {};
  const ORG = config.organization || "dojo-de-codigo";
  const BASE_TITLE = document.title;

  /* ------------------------------------------------------------------
     Utilidades seguras de DOM
  ------------------------------------------------------------------ */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined) continue;
      if (key === "className") {
        node.className = value;
      } else if (key === "textContent") {
        node.textContent = value;
      } else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else {
        node.setAttribute(key, String(value));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined) continue;
      node.append(
        typeof child === "string" ? document.createTextNode(child) : child
      );
    }
    return node;
  }

  function formatDateBR(isoString) {
    if (!isoString) return "";
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(isoString));
    } catch {
      return "";
    }
  }

  /* ------------------------------------------------------------------
     Menu mobile
  ------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu de navegação");
    };

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal suave (progressive enhancement)
  ------------------------------------------------------------------ */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("has-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px -10px 0px" }
    );

    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        item.classList.add("is-visible");
      } else {
        observer.observe(item);
      }
    });
  }

  /* ------------------------------------------------------------------
     Próximo encontro (alimentado por js/config.js)
  ------------------------------------------------------------------ */
  function renderNextEvent() {
    const container = document.getElementById("next-event-card");
    const ev = config.nextEvent;
    if (!container || !ev) return;

    const actions = [];
    if (ev.scheduled && ev.registrationUrl) {
      actions.push(
        el("a", {
          href: ev.registrationUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn--primary",
          textContent: ev.registrationLabel || "Inscrever-se",
        })
      );
    } else {
      actions.push(
        el("a", {
          href: `https://github.com/${ORG}`,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn--primary",
          textContent: "Acompanhar no GitHub",
        })
      );
    }

    if (ev.streamUrl) {
      actions.push(
        el("a", {
          href: ev.streamUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn--secondary",
          textContent: "Canal no YouTube ↗",
        })
      );
    } else {
      actions.push(
        el("a", {
          href: "#timer",
          className: "btn btn--secondary",
          textContent: "Testar Timer ao vivo",
        })
      );
    }

    const left = el("div", {}, [
      el("span", {
        className: "event-pill",
        textContent: ev.scheduled
          ? `● Confirmado · ${ev.edition}`
          : `✦ Em preparação · ${ev.edition}`,
      }),
      el("h2", { textContent: ev.title }),
      el("p", { textContent: ev.description }),
      el("div", { className: "event-actions" }, actions),
    ]);

    const metaItems = [
      ["Quando", ev.dateLabel],
      ["Local / Formato", ev.timeLabel],
      ["Dinâmica", ev.format],
      ["Stack", ev.language],
    ].map(([label, value]) =>
      el("div", { className: "event-meta__item" }, [
        el("span", { className: "event-meta__label", textContent: label }),
        el("span", { className: "event-meta__value", textContent: value }),
      ])
    );

    const right = el("div", { className: "event-meta" }, metaItems);
    container.replaceChildren(left, right);
  }

  /* ------------------------------------------------------------------
     Canais da comunidade (alimentado por js/config.js)
  ------------------------------------------------------------------ */
  function renderChannels() {
    const container = document.getElementById("channel-links");
    const links = config.links || {};
    if (!container) return;

    const items = [
      { label: "GitHub (@dojo-de-codigo)", url: links.github },
      { label: "Canal no YouTube", url: links.youtube },
      { label: "Formulário de participação", url: links.form },
      { label: "Comunidade", url: links.community },
    ];

    const nodes = items.map((item) => {
      if (item.url) {
        return el("a", {
          href: item.url,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "channel-chip",
          textContent: `${item.label} ↗`,
        });
      }
      return el("span", { className: "channel-chip channel-chip--soon" }, [
        item.label,
        el("span", { className: "channel-chip__tag", textContent: "Em breve" }),
      ]);
    });

    container.replaceChildren(...nodes);
  }

  /* ------------------------------------------------------------------
     Repositórios dinâmicos do GitHub + fallback de katas sugeridos
  ------------------------------------------------------------------ */
  function renderStarterKatas(container, noticeText) {
    const katas = config.starterKatas || [];
    const nodes = [];

    if (noticeText) {
      nodes.push(
        el("div", { className: "repos-notice" }, [
          el("span", {}, [
            el("strong", { textContent: "Retomada em andamento: " }),
            noticeText,
          ]),
          el("a", {
            href: `https://github.com/${ORG}`,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--sm btn--secondary",
            textContent: "Ver organização no GitHub",
          }),
        ])
      );
    }

    for (const kata of katas) {
      const tags = (kata.tags || []).map((t) =>
        el("span", { className: "tag", textContent: t })
      );

      nodes.push(
        el("article", { className: "repo-card" }, [
          el("div", {}, [
            el("div", { className: "repo-card__top" }, [
              el("span", { className: "repo-card__code", textContent: kata.code }),
              el("span", { className: "repo-card__badge", textContent: kata.level }),
            ]),
            el("h3", { textContent: kata.title }),
            el("p", { textContent: kata.summary }),
          ]),
          el("div", { className: "repo-card__footer" }, [
            el("div", { className: "tag-list" }, tags),
            el("span", { textContent: "Kata sugerido" }),
          ]),
        ])
      );
    }

    container.replaceChildren(...nodes);
  }

  async function initRepos() {
    const container = document.getElementById("repos-container");
    const filtersEl = document.getElementById("repo-filters");
    if (!container || !filtersEl) return;

    const ignoredRepos = new Set([".github", `${ORG}.github.io`]);

    try {
      const response = await fetch(
        `https://api.github.com/orgs/${ORG}/repos?sort=updated&per_page=50`,
        { headers: { Accept: "application/vnd.github+json" } }
      );

      if (!response.ok) {
        throw new Error(`GitHub API HTTP ${response.status}`);
      }

      const rawRepos = await response.json();
      const dojoRepos = (Array.isArray(rawRepos) ? rawRepos : []).filter(
        (repo) => !repo.archived && !ignoredRepos.has(repo.name)
      );

      if (dojoRepos.length === 0) {
        filtersEl.replaceChildren();
        renderStarterKatas(
          container,
          "assim que os primeiros repositórios de katas forem criados na organização, eles aparecerão automaticamente aqui. Enquanto isso, veja sugestões de desafios para começar:"
        );
        return;
      }

      const languages = Array.from(
        new Set(dojoRepos.map((r) => r.language).filter(Boolean))
      ).sort();

      let activeLang = "Todos";

      const renderList = () => {
        const filtered =
          activeLang === "Todos"
            ? dojoRepos
            : dojoRepos.filter((r) => r.language === activeLang);

        const cards = filtered.map((repo) => {
          const topics = (repo.topics || []).slice(0, 3);
          return el("article", { className: "repo-card" }, [
            el("div", {}, [
              el("div", { className: "repo-card__top" }, [
                el("span", {
                  className: "repo-card__code",
                  textContent: repo.language || "Multi-linguagem",
                }),
                el("span", {
                  className: "repo-card__badge",
                  textContent: `★ ${repo.stargazers_count || 0}`,
                }),
              ]),
              el("h3", {}, [
                el("a", {
                  href: repo.html_url,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  textContent: repo.name,
                }),
              ]),
              el("p", {
                textContent:
                  repo.description ||
                  "Repositório colaborativo de encontro do Dojô de Código.",
              }),
            ]),
            el("div", { className: "repo-card__footer" }, [
              el(
                "div",
                { className: "tag-list" },
                topics.length
                  ? topics.map((t) =>
                      el("span", { className: "tag", textContent: `#${t}` })
                    )
                  : [
                      el("span", {
                        className: "tag",
                        textContent: `Atualizado em ${formatDateBR(
                          repo.updated_at
                        )}`,
                      }),
                    ]
              ),
              el("a", {
                href: repo.html_url,
                target: "_blank",
                rel: "noopener noreferrer",
                textContent: "Abrir repo ↗",
              }),
            ]),
          ]);
        });

        container.replaceChildren(...cards);
      };

      if (languages.length > 0) {
        const allOptions = ["Todos", ...languages];
        const renderFilters = () => {
          const buttons = allOptions.map((lang) =>
            el("button", {
              type: "button",
              className: `chip${activeLang === lang ? " is-active" : ""}`,
              textContent: lang,
              onClick: () => {
                activeLang = lang;
                renderFilters();
                renderList();
              },
            })
          );
          filtersEl.replaceChildren(...buttons);
        };
        renderFilters();
      }

      renderList();
    } catch {
      filtersEl.replaceChildren();
      renderStarterKatas(
        container,
        "não foi possível consultar a API do GitHub agora. Confira os katas sugeridos abaixo ou acesse diretamente a organização:"
      );
    }
  }

  /* ------------------------------------------------------------------
     Timer de Dojo + Fila de Piloto/Copiloto
  ------------------------------------------------------------------ */
  function initDojoTimer() {
    const displayEl = document.getElementById("timer-display");
    const statusEl = document.getElementById("timer-status");
    const roundEl = document.getElementById("timer-round-label");
    const progressEl = document.getElementById("timer-progress");
    const ringWrapEl = progressEl ? progressEl.closest(".timer-ring-wrap") : null;
    const toggleBtn = document.getElementById("timer-toggle");
    const rotateBtn = document.getElementById("timer-rotate");
    const resetBtn = document.getElementById("timer-reset");
    const soundBtn = document.getElementById("timer-sound-btn");
    const soundIcon = document.getElementById("timer-sound-icon");
    const durationBtns = document.querySelectorAll("[data-minutes]");

    const pilotEl = document.getElementById("current-pilot");
    const copilotEl = document.getElementById("current-copilot");
    const queueListEl = document.getElementById("queue-list");
    const queueCountEl = document.getElementById("queue-count");
    const queueForm = document.getElementById("queue-form");
    const participantInput = document.getElementById("participant-input");
    const shuffleBtn = document.getElementById("queue-shuffle");

    if (!displayEl || !toggleBtn || !queueListEl) return;

    const CIRCUMFERENCE = 2 * Math.PI * 96; // r="96"
    const STORAGE_KEY = "dojo_de_codigo_participants_v1";
    const defaults = config.timerDefaults || {};
    const warningThreshold = defaults.warningSeconds || 30;

    let roundMinutes = defaults.roundMinutes || 5;
    let totalSeconds = roundMinutes * 60;
    let remainingSeconds = totalSeconds;
    let roundNumber = 1;
    let running = false;
    let soundEnabled = true;
    let intervalId = null;

    function loadParticipants() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (Array.isArray(saved) && saved.length > 0) {
          return saved.map((s) => String(s).trim()).filter(Boolean);
        }
      } catch {
        // Ignora falhas de storage em navegação privada
      }
      return [...(defaults.defaultParticipants || ["Ana", "Bruno", "Carla", "Diego"])];
    }

    let participants = loadParticipants();

    function saveParticipants() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
      } catch {
        // Ignora se localStorage estiver bloqueado
      }
    }

    function playGong() {
      if (!soundEnabled) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 suave

        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now + idx * 0.14);

          gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
          gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.14);
          osc.stop(now + idx * 0.14 + 0.6);
        });
      } catch {
        // Alguns browsers bloqueiam áudio sem interação recente
      }
    }

    function formatClock(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function renderTimer() {
      const clockText = formatClock(remainingSeconds);
      displayEl.textContent = clockText;
      roundEl.textContent = `Rodada #${roundNumber}`;

      const ratio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
      const offset = CIRCUMFERENCE * (1 - ratio);
      progressEl.style.strokeDasharray = String(CIRCUMFERENCE);
      progressEl.style.strokeDashoffset = String(offset);

      ringWrapEl.classList.toggle(
        "is-warning",
        remainingSeconds > 0 && remainingSeconds <= warningThreshold
      );
      ringWrapEl.classList.toggle("is-finished", remainingSeconds === 0);

      if (remainingSeconds === 0) {
        statusEl.textContent = "Tempo esgotado! Hora de trocar.";
        toggleBtn.textContent = "Iniciar próxima";
        document.title = `⏰ Troca! · {dojô de código}`;
      } else if (running) {
        statusEl.textContent =
          remainingSeconds <= warningThreshold
            ? "Últimos segundos da rodada!"
            : "Rodada em andamento";
        toggleBtn.textContent = "Pausar";
        document.title = `${clockText} · {dojô de código}`;
      } else {
        statusEl.textContent =
          remainingSeconds === totalSeconds ? "Pronto para começar" : "Pausado";
        toggleBtn.textContent =
          remainingSeconds === totalSeconds ? "Iniciar rodada" : "Continuar";
        document.title = BASE_TITLE;
      }
    }

    function renderQueue() {
      pilotEl.textContent = participants[0] || "Adicione alguém";
      copilotEl.textContent =
        participants[1] || (participants.length === 1 ? "Aguardando 2ª pessoa" : "—");
      queueCountEl.textContent = String(participants.length);

      if (participants.length === 0) {
        queueListEl.replaceChildren(
          el("li", {
            className: "queue-item",
            textContent: "Nenhum participante na fila ainda. Adicione nomes acima!",
          })
        );
        return;
      }

      const items = participants.map((name, index) => {
        const leftChildren = [
          el("span", {
            className: "queue-item__pos",
            textContent: `${index + 1}.`,
          }),
          el("span", { textContent: name }),
        ];

        if (index === 0) {
          leftChildren.push(
            el("span", {
              className: "queue-item__role queue-item__role--pilot",
              textContent: "PILOTO",
            })
          );
        } else if (index === 1) {
          leftChildren.push(
            el("span", {
              className: "queue-item__role queue-item__role--copilot",
              textContent: "COPILOTO",
            })
          );
        }

        return el("li", { className: "queue-item" }, [
          el("div", { className: "queue-item__left" }, leftChildren),
          el("button", {
            type: "button",
            className: "queue-item__remove",
            "aria-label": `Remover ${name} da fila`,
            textContent: "×",
            onClick: () => {
              participants.splice(index, 1);
              saveParticipants();
              renderQueue();
            },
          }),
        ]);
      });

      queueListEl.replaceChildren(...items);
    }

    function stopTimer() {
      running = false;
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function rotatePair() {
      stopTimer();
      if (participants.length > 1) {
        const previousPilot = participants.shift();
        participants.push(previousPilot);
        saveParticipants();
        renderQueue();
      }
      roundNumber += 1;
      remainingSeconds = totalSeconds;
      renderTimer();
    }

    function startTimer() {
      if (remainingSeconds === 0) {
        rotatePair();
      }
      running = true;
      renderTimer();
      intervalId = window.setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds -= 1;
          if (remainingSeconds === 0) {
            stopTimer();
            playGong();
          }
          renderTimer();
        }
      }, 1000);
    }

    toggleBtn.addEventListener("click", () => {
      if (running) {
        stopTimer();
        renderTimer();
      } else {
        startTimer();
      }
    });

    rotateBtn.addEventListener("click", rotatePair);

    resetBtn.addEventListener("click", () => {
      stopTimer();
      remainingSeconds = totalSeconds;
      renderTimer();
    });

    durationBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mins = Number(btn.dataset.minutes);
        if (!mins) return;
        stopTimer();
        roundMinutes = mins;
        totalSeconds = mins * 60;
        remainingSeconds = totalSeconds;

        durationBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderTimer();
      });
    });

    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    });

    queueForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = participantInput.value.trim();
      if (!name) return;
      participants.push(name);
      participantInput.value = "";
      saveParticipants();
      renderQueue();
      participantInput.focus();
    });

    shuffleBtn.addEventListener("click", () => {
      for (let i = participants.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [participants[i], participants[j]] = [participants[j], participants[i]];
      }
      saveParticipants();
      renderQueue();
    });

    renderTimer();
    renderQueue();
  }

  /* ------------------------------------------------------------------
     Bootstrap
  ------------------------------------------------------------------ */
  initMobileNav();
  initReveal();
  renderNextEvent();
  renderChannels();
  initRepos();
  initDojoTimer();
})();
