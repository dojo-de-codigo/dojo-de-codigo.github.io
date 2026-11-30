import { el } from "../dom.js";

/**
 * Renderiza os chips de canais oficiais na seção #participar.
 */
export function renderChannelsSection(links) {
  const container = document.getElementById("channel-links");
  if (!container) return;

  const items = [
    { label: "GitHub (@dojo-de-codigo)", url: links.github },
    { label: "Formulário de inscrição", url: links.form },
    { label: "Formulário de feedback", url: links.feedback },
    { label: "Canal no YouTube", url: links.youtube },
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
