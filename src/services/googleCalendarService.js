/**
 * Serviço opcional para buscar eventos diretamente da Google Calendar API v3
 * quando `googleCalendar.apiKey` está configurada em site.config.js.
 */
export async function fetchGoogleCalendarEvents(
  { calendarId, apiKey, formUrl = "", youtubeUrl = "" },
  fetchImpl = fetch
) {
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

  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Google Calendar API HTTP ${response.status}`);
  }

  const data = await response.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items
    .filter((item) => item.status !== "cancelled" && item.start)
    .map((item, idx) => {
      const startIso =
        item.start.dateTime || `${item.start.date}T19:00:00-03:00`;
      let durationMinutes = 90;

      if (item.start.dateTime && item.end && item.end.dateTime) {
        const diff = Math.round(
          (new Date(item.end.dateTime) - new Date(item.start.dateTime)) / 60000
        );
        if (diff > 0) durationMinutes = diff;
      }

      const cleanDesc = (item.description || "").replace(/<[^>]+>/g, "").trim();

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
        description:
          cleanDesc ||
          "Encontro ao vivo do Dojô de Código. Adicione à sua agenda para receber lembretes!",
        registrationUrl: formUrl,
        registrationLabel: "Inscrever-se pelo formulário",
        streamUrl: youtubeUrl,
      };
    });
}
