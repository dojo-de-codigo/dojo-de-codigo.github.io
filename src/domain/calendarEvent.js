/**
 * Domínio puro de eventos de calendário, URLs do Google Calendar e geração de .ics (RFC 5545).
 */

export function parseEventDate(isoString) {
  if (!isoString) return null;
  const date = new Date(isoString);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toUtcCalendarStamp(date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

export function encodeBase64(text) {
  if (typeof btoa === "function") return btoa(text);
  if (typeof Buffer !== "undefined") {
    return Buffer.from(text, "utf8").toString("base64");
  }
  return text;
}

export function buildGoogleCalendarSubscribeUrl(calendarId) {
  const cid = encodeBase64(calendarId);
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(cid)}`;
}

export function buildGoogleCalendarEmbedUrl({
  calendarId,
  timezone = "America/Sao_Paulo",
  accentColor = "#9E12C6",
  embedMode = "MONTH",
}) {
  const params = new URLSearchParams({
    src: calendarId,
    ctz: timezone,
    color: accentColor,
    showTitle: "0",
    showPrint: "0",
    showCalendars: "0",
    showTz: "1",
    mode: embedMode,
  });
  return `https://calendar.google.com/calendar/embed?${params.toString()}`;
}

export function buildGoogleCalendarTemplateUrl(
  event,
  { organization = "dojo-de-codigo", timezone = "America/Sao_Paulo" } = {}
) {
  const start = parseEventDate(event.start);
  if (!start) return "";
  const end = new Date(start.getTime() + (event.durationMinutes || 90) * 60000);
  const details = [
    event.description || "",
    event.format ? `Formato: ${event.format}` : "",
    event.registrationUrl ? `Inscrição: ${event.registrationUrl}` : "",
    `Organização: https://github.com/${organization}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `{dojô de código} ${event.title}`,
    dates: `${toUtcCalendarStamp(start)}/${toUtcCalendarStamp(end)}`,
    details,
    location: event.location || "Online",
    ctz: timezone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function escapeIcsText(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function generateIcsContent(
  event,
  { organization = "dojo-de-codigo", now = new Date() } = {}
) {
  const start = parseEventDate(event.start);
  if (!start) return "";
  const end = new Date(start.getTime() + (event.durationMinutes || 90) * 60000);
  const uid = `${event.id || "dojo-event"}-${start.getTime()}@dojo-de-codigo.github.io`;
  const details = [
    event.description || "",
    event.format ? `Formato: ${event.format}` : "",
    event.registrationUrl ? `Inscrição: ${event.registrationUrl}` : "",
    `https://github.com/${organization}`,
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dojo de Codigo//Agenda//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toUtcCalendarStamp(now)}`,
    `DTSTART:${toUtcCalendarStamp(start)}`,
    `DTEND:${toUtcCalendarStamp(end)}`,
    `SUMMARY:${escapeIcsText(`{dojô de código} ${event.title}`)}`,
    `DESCRIPTION:${escapeIcsText(details)}`,
    `LOCATION:${escapeIcsText(event.location || "Online")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function selectFeaturedEvent(events, now = new Date()) {
  if (!Array.isArray(events) || events.length === 0) return null;
  const cutoff = now.getTime() - 2 * 3600 * 1000;
  const upcoming = events
    .filter((ev) => {
      const d = parseEventDate(ev.start);
      return d && d.getTime() >= cutoff;
    })
    .sort((a, b) => new Date(a.start) - new Date(b.start));

  return upcoming[0] || events[0];
}
