import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildGoogleCalendarEmbedUrl,
  buildGoogleCalendarSubscribeUrl,
  buildGoogleCalendarTemplateUrl,
  generateIcsContent,
  selectFeaturedEvent,
} from "../src/domain/calendarEvent.js";

describe("calendarEvent", () => {
  it("gera URL de assinatura com cid em Base64", () => {
    const id =
      "abba92b627888803af41bec5652559cef1adc479e9cf94b6386520ad3164ffe6@group.calendar.google.com";
    const url = buildGoogleCalendarSubscribeUrl(id);
    assert.match(url, /^https:\/\/calendar\.google\.com\/calendar\/r\?cid=/);
    assert.ok(
      url.includes(
        "YWJiYTkyYjYyNzg4ODgwM2FmNDFiZWM1NjUyNTU5Y2VmMWFkYzQ3OWU5Y2Y5NGI2Mzg2NTIwYWQzMTY0ZmZlNkBncm91cC5jYWxlbmRhci5nb29nbGUuY29t"
      )
    );
  });

  it("gera URL de embed com cor e fuso da marca", () => {
    const url = buildGoogleCalendarEmbedUrl({
      calendarId: "dojo@group.calendar.google.com",
      accentColor: "#9E12C6",
    });
    assert.ok(url.includes("color=%239E12C6"));
    assert.ok(url.includes("ctz=America%2FSao_Paulo"));
  });

  it("gera URL de template e arquivo .ics válidos para evento agendado", () => {
    const event = {
      id: "dojo-001",
      title: "FizzBuzz",
      start: "2026-12-10T19:30:00-03:00",
      durationMinutes: 90,
      location: "Online",
      description: "Sessão de aquecimento",
    };

    const gcalUrl = buildGoogleCalendarTemplateUrl(event);
    assert.ok(gcalUrl.includes("action=TEMPLATE"));
    assert.ok(gcalUrl.includes("20261210T223000Z%2F20261211T000000Z"));

    const ics = generateIcsContent(event, { now: new Date("2026-12-01T00:00:00Z") });
    assert.ok(ics.includes("BEGIN:VCALENDAR"));
    assert.ok(ics.includes("DTSTART:20261210T223000Z"));
    assert.ok(ics.includes("DTEND:20261211T000000Z"));
    assert.ok(ics.includes("SUMMARY:{dojô de código} FizzBuzz"));
    assert.ok(ics.includes("END:VCALENDAR"));
  });

  it("seleciona o próximo evento futuro mais próximo", () => {
    const now = new Date("2026-12-05T12:00:00-03:00");
    const events = [
      { id: "passado", start: "2026-11-01T19:00:00-03:00" },
      { id: "longe", start: "2026-12-20T19:00:00-03:00" },
      { id: "proximo", start: "2026-12-10T19:00:00-03:00" },
    ];
    assert.equal(selectFeaturedEvent(events, now).id, "proximo");
  });
});
