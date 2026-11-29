(() => {
  const config = window.DOJO_CONFIG || {};
  const ORG = config.organization || "dojo-de-codigo";
  const TIMEZONE = config.timezone || "America/Sao_Paulo";
  const BASE_TITLE = document.title;

  /* ------------------------------------------------------------------
     Utilidades seguras de DOM e datas
  ------------------------------------------------------------------ */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined) continue;
      if (key === "className") {
        node.className = value;
      } else if (key === "textContent") {
        node.textContent = value;
      } else if (key === "disabled") {
        node.disabled = Boolean(value);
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

  function parseEventDate(isoString) {
    if (!isoString) return null;
    const d = new Date(isoString);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function formatEventDateLabel(ev) {
    const start = parseEventDate(ev.start);
    if (!start) return ev.dateLabel || "Data a definir";
    return new Intl.DateTimeFormat("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(start);
  }

  function formatEventTimeLabel(ev) {
    const start = parseEventDate(ev.start);
    if (!start) return ev.timeLabel || "Online · Ao vivo";
    const end = new Date(start.getTime() + (ev.durationMinutes || 90) * 60000);
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${fmt.format(start)} – ${fmt.format(end)} (BRT)`;
  }

  function toUtcCalendarStamp(date) {
    return date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  }

  function buildGoogleCalendarUrl(ev) {
    const start = parseEventDate(ev.start);
    if (!start) return "";
    const end = new Date(start.getTime() + (ev.durationMinutes || 90) * 60000);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `{dojô de código} ${ev.title}`,
      dates: `${toUtcCalendarStamp(start)}/${toUtcCalendarStamp(end)}`,
      details: [
        ev.description || "",
        ev.format ? `Formato: ${ev.format}` : "",
        ev.registrationUrl ? `Inscrição: ${ev.registrationUrl}` : "",
        `Organização: https://github.com/${ORG}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      location: ev.location || "Online",
      ctz: TIMEZONE,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function downloadEventIcs(ev) {
    const start = parseEventDate(ev.start);
    if (!start) return;
    const end = new Date(start.getTime() + (ev.durationMinutes || 90) * 60000);
    const uid = `${ev.id || "dojo-event"}-${start.getTime()}@dojo-de-codigo.github.io`;
    const details = [
      ev.description || "",
      ev.format ? `Formato: ${ev.format}` : "",
      ev.registrationUrl ? `Inscrição: ${ev.registrationUrl}` : "",
      `https://github.com/${ORG}`,
    ]
      .filter(Boolean)
      .join("\n");

    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Dojo de Codigo//Agenda//PT-BR",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${toUtcCalendarStamp(new Date())}`,
      `DTSTART:${toUtcCalendarStamp(start)}`,
      `DTEND:${toUtcCalendarStamp(end)}`,
      `SUMMARY:${escapeIcsText(`{dojô de código} ${ev.title}`)}`,
      `DESCRIPTION:${escapeIcsText(details)}`,
      `LOCATION:${escapeIcsText(ev.location || "Online")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];

    const blob = new Blob([lines.join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${ev.id || "dojo-de-codigo"}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
     Agenda, Próximo Encontro & Integração Google Calendar
  ------------------------------------------------------------------ */
  function initAgenda() {
    const nextEventContainer = document.getElementById("next-event-card");
    const subscribeSlot = document.getElementById("calendar-subscribe-slot");
    const tabsEl = document.getElementById("agenda-tabs");
    const nativeView = document.getElementById("agenda-native-view");
    const googleView = document.getElementById("agenda-google-view");
    const gcalIframe = document.getElementById("gcal-iframe");

    const calMonthLabel = document.getElementById("cal-month-label");
    const calGrid = document.getElementById("cal-grid");
    const calPrevBtn = document.getElementById("cal-prev");
    const calNextBtn = document.getElementById("cal-next");
    const calTodayBtn = document.getElementById("cal-today");

    const listEl = document.getElementById("agenda-list");
    const listTitleEl = document.getElementById("agenda-list-title");
    const clearFilterBtn = document.getElementById("agenda-clear-filter");

    if (!nextEventContainer || !calGrid || !listEl) return;

    const events = Array.isArray(config.events) ? config.events : [];
    const gcal = config.googleCalendar || {};
    const calendarId = (gcal.calendarId || "").trim();

    // 1. Botão de assinar Google Calendar + aba de embed oficial (se calendarId existir)
    if (subscribeSlot) {
      if (calendarId) {
        const subscribeUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(
          calendarId
        )}`;
        subscribeSlot.replaceChildren(
          el("a", {
            href: subscribeUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--secondary btn--sm",
            textContent: "+ Assinar no Google Calendar ↗",
          })
        );
      } else {
        subscribeSlot.replaceChildren(
          el("span", { className: "channel-chip channel-chip--soon" }, [
            "Agenda Google Calendar",
            el("span", { className: "channel-chip__tag", textContent: "Em breve" }),
          ])
        );
      }
    }

    if (calendarId && tabsEl && gcalIframe && nativeView && googleView) {
      tabsEl.hidden = false;
      const embedParams = new URLSearchParams({
        src: calendarId,
        ctz: gcal.timezone || TIMEZONE,
        showTitle: "0",
        showPrint: "0",
        showCalendars: "0",
        showTz: "1",
        mode: "MONTH",
      });
      gcalIframe.src = `https://calendar.google.com/calendar/embed?${embedParams.toString()}`;

      const tabButtons = tabsEl.querySelectorAll("[data-agenda-view]");
      tabButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const view = btn.dataset.agendaView;
          tabButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
          nativeView.hidden = view !== "native";
          googleView.hidden = view !== "google";
        });
      });
    }

    // 2. Próximo encontro em destaque
    const now = new Date();
    const upcomingScheduled = events
      .filter((ev) => {
        const d = parseEventDate(ev.start);
        return d && d.getTime() >= now.getTime() - 2 * 3600 * 1000;
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));

    const featured = upcomingScheduled[0] || events[0];

    if (featured) {
      const hasDate = Boolean(parseEventDate(featured.start));
      const isConfirmed = featured.status === "confirmed" || hasDate;
      const actions = [];

      if (featured.registrationUrl) {
        actions.push(
          el("a", {
            href: featured.registrationUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--primary",
            textContent: featured.registrationLabel || "Inscrever-se",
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

      if (hasDate) {
        actions.push(
          el("a", {
            href: buildGoogleCalendarUrl(featured),
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--secondary",
            textContent: "+ Google Calendar ↗",
          })
        );
        actions.push(
          el("button", {
            type: "button",
            className: "btn btn--outline",
            textContent: "Baixar .ics",
            onClick: () => downloadEventIcs(featured),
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
          textContent: isConfirmed
            ? `● Confirmado · ${featured.edition}`
            : `✦ Em preparação · ${featured.edition}`,
        }),
        el("h2", { textContent: featured.title }),
        el("p", { textContent: featured.description }),
        el("div", { className: "event-actions" }, actions),
      ]);

      const metaItems = [
        ["Quando", formatEventDateLabel(featured)],
        ["Horário / Local", formatEventTimeLabel(featured)],
        ["Dinâmica", featured.format || "Randori (Piloto & Copiloto)"],
        ["Stack", featured.language || "A definir com a comunidade"],
      ].map(([label, value]) =>
        el("div", { className: "event-meta__item" }, [
          el("span", { className: "event-meta__label", textContent: label }),
          el("span", { className: "event-meta__value", textContent: value }),
        ])
      );

      nextEventContainer.replaceChildren(
        left,
        el("div", { className: "event-meta" }, metaItems)
      );
    }

    // 3. Calendário mensal interativo + lista de eventos
    const eventsByDay = new Map();
    events.forEach((ev) => {
      const d = parseEventDate(ev.start);
      if (!d) return;
      const key = toDateKey(d);
      if (!eventsByDay.has(key)) eventsByDay.set(key, []);
      eventsByDay.get(key).push(ev);
    });

    const initialAnchor = parseEventDate(featured && featured.start) || new Date();
    let viewYear = initialAnchor.getFullYear();
    let viewMonth = initialAnchor.getMonth();
    let selectedDayKey = null;

    function renderEventList() {
      const itemsToShow = selectedDayKey
        ? eventsByDay.get(selectedDayKey) || []
        : events;

      if (selectedDayKey) {
        const [y, m, d] = selectedDayKey.split("-").map(Number);
        const label = new Intl.DateTimeFormat("pt-BR", {
          day: "2-digit",
          month: "long",
        }).format(new Date(y, m - 1, d));
        listTitleEl.textContent = `Encontros em ${label}`;
        clearFilterBtn.hidden = false;
      } else {
        listTitleEl.textContent = "Próximas sessões";
        clearFilterBtn.hidden = true;
      }

      if (itemsToShow.length === 0) {
        listEl.replaceChildren(
          el("div", { className: "agenda-item" }, [
            el("p", {
              textContent:
                "Nenhum encontro agendado para esta data. Clique em 'Ver todos' para listar a programação completa.",
            }),
          ])
        );
        return;
      }

      const cards = itemsToShow.map((ev) => {
        const hasDate = Boolean(parseEventDate(ev.start));
        const isConfirmed = ev.status === "confirmed" || hasDate;
        const actionNodes = [];

        if (hasDate) {
          actionNodes.push(
            el("a", {
              href: buildGoogleCalendarUrl(ev),
              target: "_blank",
              rel: "noopener noreferrer",
              className: "chip",
              textContent: "+ Google Calendar ↗",
            })
          );
          actionNodes.push(
            el("button", {
              type: "button",
              className: "chip",
              textContent: "Baixar .ics",
              onClick: () => downloadEventIcs(ev),
            })
          );
        }

        if (ev.registrationUrl) {
          actionNodes.push(
            el("a", {
              href: ev.registrationUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "chip is-active",
              textContent: "Inscrever-se ↗",
            })
          );
        }

        if (ev.streamUrl) {
          actionNodes.push(
            el("a", {
              href: ev.streamUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "chip",
              textContent: "YouTube ↗",
            })
          );
        }

        const children = [
          el("div", { className: "agenda-item__top" }, [
            el("span", {
              className: "agenda-item__edition",
              textContent: ev.edition || "Dojô",
            }),
            el("span", {
              className: `agenda-item__status${
                isConfirmed ? " agenda-item__status--confirmed" : ""
              }`,
              textContent: isConfirmed ? "Confirmado" : "Em preparação",
            }),
          ]),
          el("h4", { textContent: ev.title }),
          el("div", {
            className: "agenda-item__meta",
            textContent: `${formatEventDateLabel(ev)} · ${formatEventTimeLabel(
              ev
            )}`,
          }),
          el("p", { textContent: ev.description || "" }),
        ];

        if (actionNodes.length > 0) {
          children.push(
            el("div", { className: "agenda-item__actions" }, actionNodes)
          );
        }

        return el("article", { className: "agenda-item" }, children);
      });

      listEl.replaceChildren(...cards);
    }

    function renderCalendar() {
      const monthDate = new Date(viewYear, viewMonth, 1);
      calMonthLabel.textContent = new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
      }).format(monthDate);

      const firstWeekday = monthDate.getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const todayKey = toDateKey(new Date());

      const cells = [];

      for (let i = 0; i < firstWeekday; i += 1) {
        cells.push(
          el("span", {
            className: "cal-day cal-day--empty",
            "aria-hidden": "true",
          })
        );
      }

      for (let day = 1; day <= daysInMonth; day += 1) {
        const key = toDateKey(new Date(viewYear, viewMonth, day));
        const hasEvent = eventsByDay.has(key);
        const isToday = key === todayKey;
        const isSelected = key === selectedDayKey;

        const classes = ["cal-day"];
        if (isToday) classes.push("cal-day--today");
        if (hasEvent) classes.push("cal-day--has-event");
        if (isSelected) classes.push("cal-day--selected");

        if (hasEvent) {
          cells.push(
            el("button", {
              type: "button",
              className: classes.join(" "),
              textContent: String(day),
              "aria-label": `Ver encontro no dia ${day}`,
              "aria-pressed": String(isSelected),
              onClick: () => {
                selectedDayKey = selectedDayKey === key ? null : key;
                renderCalendar();
                renderEventList();
              },
            })
          );
        } else {
          cells.push(
            el("span", {
              className: classes.join(" "),
              textContent: String(day),
            })
          );
        }
      }

      calGrid.replaceChildren(...cells);
    }

    calPrevBtn.addEventListener("click", () => {
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      renderCalendar();
    });

    calNextBtn.addEventListener("click", () => {
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      renderCalendar();
    });

    calTodayBtn.addEventListener("click", () => {
      const today = new Date();
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      selectedDayKey = null;
      renderCalendar();
      renderEventList();
    });

    clearFilterBtn.addEventListener("click", () => {
      selectedDayKey = null;
      renderCalendar();
      renderEventList();
    });

    renderCalendar();
    renderEventList();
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
     Timer de Dojo (tempo editável + Start, Pause, Stop + Rotação)
  ------------------------------------------------------------------ */
  function initDojoTimer() {
    const displayEl = document.getElementById("timer-display");
    const statusEl = document.getElementById("timer-status");
    const roundEl = document.getElementById("timer-round-label");
    const progressEl = document.getElementById("timer-progress");
    const ringWrapEl = progressEl ? progressEl.closest(".timer-ring-wrap") : null;

    const startBtn = document.getElementById("timer-start");
    const pauseBtn = document.getElementById("timer-pause");
    const stopBtn = document.getElementById("timer-stop");
    const rotateBtn = document.getElementById("timer-rotate");
    const soundBtn = document.getElementById("timer-sound-btn");
    const soundIcon = document.getElementById("timer-sound-icon");
    const durationBtns = document.querySelectorAll("[data-minutes]");
    const customForm = document.getElementById("timer-custom-form");
    const customMinInput = document.getElementById("timer-custom-min");
    const customSecInput = document.getElementById("timer-custom-sec");

    const pilotEl = document.getElementById("current-pilot");
    const copilotEl = document.getElementById("current-copilot");
    const queueListEl = document.getElementById("queue-list");
    const queueCountEl = document.getElementById("queue-count");
    const queueForm = document.getElementById("queue-form");
    const participantInput = document.getElementById("participant-input");
    const shuffleBtn = document.getElementById("queue-shuffle");

    if (!displayEl || !startBtn || !pauseBtn || !stopBtn || !queueListEl) return;

    const CIRCUMFERENCE = 2 * Math.PI * 96; // r="96"
    const STORAGE_KEY = "dojo_de_codigo_participants_v1";
    const defaults = config.timerDefaults || {};
    const warningThreshold = defaults.warningSeconds || 30;

    let totalSeconds =
      (defaults.roundMinutes || 5) * 60 + (defaults.roundSeconds || 0);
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
        const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5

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

    function syncInputsAndChips() {
      const mins = Math.floor(totalSeconds / 60);
      const secs = totalSeconds % 60;
      if (customMinInput) customMinInput.value = String(mins);
      if (customSecInput) customSecInput.value = String(secs);

      durationBtns.forEach((b) => {
        const presetSeconds = Number(b.dataset.minutes) * 60;
        b.classList.toggle("is-active", presetSeconds === totalSeconds);
      });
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

      startBtn.disabled = running;
      pauseBtn.disabled = !running;
      stopBtn.disabled = !running && remainingSeconds === totalSeconds;

      if (remainingSeconds === 0) {
        statusEl.textContent = "Tempo esgotado! Hora de trocar.";
        startBtn.textContent = "▶ Start";
        document.title = `⏰ Troca! · {dojô de código}`;
      } else if (running) {
        statusEl.textContent =
          remainingSeconds <= warningThreshold
            ? "Últimos segundos da rodada!"
            : "Rodada em andamento";
        startBtn.textContent = "▶ Start";
        document.title = `${clockText} · {dojô de código}`;
      } else if (remainingSeconds < totalSeconds) {
        statusEl.textContent = "Pausado";
        startBtn.textContent = "▶ Retomar";
        document.title = `⏸ ${clockText} · {dojô de código}`;
      } else {
        statusEl.textContent = "Pronto para começar";
        startBtn.textContent = "▶ Start";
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

    function clearTick() {
      running = false;
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function applyDurationSeconds(newTotal) {
      const clamped = Math.max(5, Math.min(120 * 60, Math.floor(newTotal)));
      clearTick();
      totalSeconds = clamped;
      remainingSeconds = clamped;
      syncInputsAndChips();
      renderTimer();
    }

    function rotatePair() {
      clearTick();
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
      if (running) return;
      if (remainingSeconds === 0) {
        rotatePair();
      }
      running = true;
      renderTimer();
      intervalId = window.setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds -= 1;
          if (remainingSeconds === 0) {
            clearTick();
            playGong();
          }
          renderTimer();
        }
      }, 1000);
    }

    function pauseTimer() {
      if (!running) return;
      clearTick();
      renderTimer();
    }

    function stopTimer() {
      clearTick();
      remainingSeconds = totalSeconds;
      renderTimer();
    }

    startBtn.addEventListener("click", startTimer);
    pauseBtn.addEventListener("click", pauseTimer);
    stopBtn.addEventListener("click", stopTimer);
    rotateBtn.addEventListener("click", rotatePair);

    durationBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mins = Number(btn.dataset.minutes);
        if (!mins) return;
        applyDurationSeconds(mins * 60);
      });
    });

    if (customForm && customMinInput && customSecInput) {
      customForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const mins = Math.max(0, Math.min(120, Number(customMinInput.value) || 0));
        const secs = Math.max(0, Math.min(59, Number(customSecInput.value) || 0));
        const total = mins * 60 + secs;
        applyDurationSeconds(total < 5 ? 5 : total);
      });
    }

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

    syncInputsAndChips();
    renderTimer();
    renderQueue();
  }

  /* ------------------------------------------------------------------
     Bootstrap
  ------------------------------------------------------------------ */
  initMobileNav();
  initReveal();
  initAgenda();
  renderChannels();
  initRepos();
  initDojoTimer();
})();
