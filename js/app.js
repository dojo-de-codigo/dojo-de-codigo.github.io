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
     Modos suportados automaticamente:
     1) calendarId + apiKey -> busca eventos em tempo real da Google Calendar API
        e preenche o card Próximo Encontro + calendário nativo + lista + aba Embed.
     2) apenas calendarId   -> exibe diretamente o Google Calendar oficial embutido
        + botão "+ Assinar no Google Calendar" (zero duplicação manual!).
     3) sem calendarId      -> exibe eventos fallback de js/config.js.
  ------------------------------------------------------------------ */
  async function fetchGoogleCalendarEvents(calendarId, apiKey) {
    const timeMin = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
    const params = new URLSearchParams({
      key: apiKey,
      singleEvents: "true",
      orderBy: "startTime",
      timeMin,
      maxResults: "25",
    });
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
      calendarId
    )}/events?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Calendar API HTTP ${res.status}`);
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];

    return items
      .filter((item) => item.status !== "cancelled" && item.start)
      .map((item, idx) => {
        const startIso = item.start.dateTime || `${item.start.date}T19:00:00-03:00`;
        const endIso = item.end && (item.end.dateTime || item.end.date);
        let durationMinutes = 90;
        if (item.start.dateTime && item.end && item.end.dateTime) {
          const diff = Math.round(
            (new Date(item.end.dateTime) - new Date(item.start.dateTime)) / 60000
          );
          if (diff > 0) durationMinutes = diff;
        }
        return {
          id: item.id || `gcal-${idx + 1}`,
          edition: "Google Agenda · Confirmado",
          title: item.summary || "Encontro do Dojô de Código",
          status: "confirmed",
          start: startIso,
          durationMinutes,
          location: item.location || "Online",
          format: "Randori (Piloto & Copiloto)",
          language: "Aberto para todas as linguagens",
          description: (item.description || "").replace(/<[^>]+>/g, "").trim() ||
            "Encontro ao vivo do Dojô de Código. Adicione à sua agenda para receber lembretes!",
          registrationUrl: (config.links && config.links.form) || "",
          registrationLabel: "Inscrever-se pelo formulário",
          streamUrl: (config.links && config.links.youtube) || "",
          htmlLink: item.htmlLink || "",
        };
      });
  }

  async function initAgenda() {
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

    const gcal = config.googleCalendar || {};
    const calendarId = (gcal.calendarId || "").trim();
    const apiKey = (gcal.apiKey || "").trim();
    const formUrl = (config.links && config.links.form) || "";

    // 1. Configura botão "Assinar no Google Calendar" e iframe oficial quando há calendarId
    if (subscribeSlot) {
      if (calendarId) {
        const cid = typeof btoa === "function" ? btoa(calendarId) : calendarId;
        const subscribeUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(
          cid
        )}`;
        const buttons = [
          el("a", {
            href: subscribeUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn--primary btn--sm",
            textContent: "+ Assinar no Google Calendar ↗",
          }),
        ];
        if (formUrl) {
          buttons.push(
            el("a", {
              href: formUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "btn btn--secondary btn--sm",
              textContent: "Formulário de inscrição ↗",
            })
          );
        }
        subscribeSlot.replaceChildren(...buttons);
      } else {
        subscribeSlot.replaceChildren(
          el("span", { className: "channel-chip channel-chip--soon" }, [
            "Agenda Google Calendar",
            el("span", { className: "channel-chip__tag", textContent: "Em breve" }),
          ])
        );
      }
    }

    if (calendarId && gcalIframe) {
      const embedParams = new URLSearchParams({
        src: calendarId,
        ctz: gcal.timezone || TIMEZONE,
        color: "#9E12C6",
        showTitle: "0",
        showPrint: "0",
        showCalendars: "0",
        showTz: "1",
        mode: gcal.embedMode || "MONTH",
      });
      gcalIframe.src = `https://calendar.google.com/calendar/embed?${embedParams.toString()}`;
    }

    // 2. Modo Embed Direto (calendarId informado, sem apiKey): mostra direto o Google Calendar oficial!
    if (calendarId && !apiKey && nativeView && googleView) {
      nextEventContainer.hidden = true;
      if (tabsEl) tabsEl.hidden = true;
      nativeView.hidden = true;
      googleView.hidden = false;
      return;
    }

    // 3. Carrega eventos (da Google Calendar API se houver apiKey, ou fallback de config.js)
    let events = Array.isArray(config.events) ? config.events : [];
    if (calendarId && apiKey) {
      try {
        const fetched = await fetchGoogleCalendarEvents(calendarId, apiKey);
        if (fetched.length > 0) events = fetched;
      } catch {
        // Fallback gracioso para embed ou config.events caso a API falhe
      }

      if (tabsEl && nativeView && googleView) {
        tabsEl.hidden = false;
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
    }

    // 4. Próximo encontro em destaque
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
            href: "./timer/",
            className: "btn btn--secondary",
            textContent: "Abrir Timer ao vivo",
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

    const ignoredRepos = new Set([".github", `${ORG}.github.io`, "dojo-template"]);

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
     Bootstrap
  ------------------------------------------------------------------ */
  initMobileNav();
  initReveal();
  initAgenda();
  renderChannels();
  initRepos();
})();
