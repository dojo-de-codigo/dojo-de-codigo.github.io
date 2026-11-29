import {
  buildGoogleCalendarEmbedUrl,
  buildGoogleCalendarSubscribeUrl,
  buildGoogleCalendarTemplateUrl,
  generateIcsContent,
  parseEventDate,
  selectFeaturedEvent,
  toDateKey,
} from "../../domain/calendarEvent.js";
import { downloadTextFile, el } from "../dom.js";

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

function triggerIcsDownload(event, organization) {
  const content = generateIcsContent(event, { organization });
  if (!content) return;
  downloadTextFile(
    `${event.id || "dojo-de-codigo"}.ics`,
    content,
    "text/calendar;charset=utf-8"
  );
}

function renderSubscribeBar(subscribeSlot, { calendarId, formUrl }) {
  if (!subscribeSlot) return;

  if (!calendarId) {
    subscribeSlot.replaceChildren(
      el("span", { className: "channel-chip channel-chip--soon" }, [
        "Agenda Google Calendar",
        el("span", { className: "channel-chip__tag", textContent: "Em breve" }),
      ])
    );
    return;
  }

  const buttons = [
    el("a", {
      href: buildGoogleCalendarSubscribeUrl(calendarId),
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
}

function renderFeaturedEvent(container, featured, { organization, timezone }) {
  if (!featured) return;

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
        href: `https://github.com/${organization}`,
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
        href: buildGoogleCalendarTemplateUrl(featured, { organization, timezone }),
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
        onClick: () => triggerIcsDownload(featured, organization),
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

  container.replaceChildren(left, el("div", { className: "event-meta" }, metaItems));
}

/**
 * Controlador da seção #agenda:
 * - calendarId sem apiKey -> exibe Google Calendar oficial embutido + botão Assinar
 * - calendarId + apiKey   -> busca eventos via API + calendário nativo + aba Embed
 * - sem calendarId        -> usa fallbackEvents da configuração
 */
export async function initAgendaSection({ config, fetchCalendarEvents }) {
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

  renderSubscribeBar(subscribeSlot, {
    calendarId,
    formUrl: config.links.form,
  });

  if (calendarId && gcalIframe) {
    gcalIframe.src = buildGoogleCalendarEmbedUrl({
      calendarId,
      timezone: gcal.timezone || config.timezone,
      accentColor: gcal.accentColor || "#9E12C6",
      embedMode: gcal.embedMode || "MONTH",
    });
  }

  // Modo direto (Google Calendar embutido — zero edição manual)
  if (calendarId && !apiKey && nativeView && googleView) {
    nextEventContainer.hidden = true;
    if (tabsEl) tabsEl.hidden = true;
    nativeView.hidden = true;
    googleView.hidden = false;
    return;
  }

  let events = [...(config.fallbackEvents || [])];

  if (calendarId && apiKey) {
    try {
      const fetched = await fetchCalendarEvents({
        calendarId,
        apiKey,
        formUrl: config.links.form,
        youtubeUrl: config.links.youtube,
      });
      if (fetched.length > 0) events = fetched;
    } catch {
      // Mantém fallback em caso de indisponibilidade da API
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

  const featured = selectFeaturedEvent(events);
  renderFeaturedEvent(nextEventContainer, featured, {
    organization: config.organization,
    timezone: config.timezone,
  });

  const eventsByDay = new Map();
  events.forEach((ev) => {
    const d = parseEventDate(ev.start);
    if (!d) return;
    const key = toDateKey(d);
    if (!eventsByDay.has(key)) eventsByDay.set(key, []);
    eventsByDay.get(key).push(ev);
  });

  const anchor = parseEventDate(featured && featured.start) || new Date();
  let viewYear = anchor.getFullYear();
  let viewMonth = anchor.getMonth();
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
            href: buildGoogleCalendarTemplateUrl(ev, {
              organization: config.organization,
              timezone: config.timezone,
            }),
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
            onClick: () => triggerIcsDownload(ev, config.organization),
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
          textContent: `${formatEventDateLabel(ev)} · ${formatEventTimeLabel(ev)}`,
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
