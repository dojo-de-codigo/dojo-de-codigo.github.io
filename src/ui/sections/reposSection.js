import {
  extractLanguages,
  filterDojoRepositories,
  filterRepositoriesByLanguage,
} from "../../domain/repoCatalog.js";
import { el, formatDateBR } from "../dom.js";

function renderStarterKatas(container, { organization, starterKatas }, noticeText) {
  const nodes = [];

  if (noticeText) {
    nodes.push(
      el("div", { className: "repos-notice" }, [
        el("span", {}, [
          el("strong", { textContent: "Retomada em andamento: " }),
          noticeText,
        ]),
        el("a", {
          href: `https://github.com/${organization}`,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn--sm btn--secondary",
          textContent: "Ver organização no GitHub",
        }),
      ])
    );
  }

  for (const kata of starterKatas) {
    const tags = (kata.tags || []).map((tag) =>
      el("span", { className: "tag", textContent: tag })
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

function createRepoCard(repo) {
  const topics = (repo.topics || []).slice(0, 3);
  const footerTags = topics.length
    ? topics.map((t) => el("span", { className: "tag", textContent: `#${t}` }))
    : [
        el("span", {
          className: "tag",
          textContent: `Atualizado em ${formatDateBR(repo.updated_at)}`,
        }),
      ];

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
      el("div", { className: "tag-list" }, footerTags),
      el("a", {
        href: repo.html_url,
        target: "_blank",
        rel: "noopener noreferrer",
        textContent: "Abrir repo ↗",
      }),
    ]),
  ]);
}

/**
 * Controlador da seção #katas — lista dinamicamente os repositórios da organização.
 */
export async function initReposSection({ config, fetchRepos }) {
  const container = document.getElementById("repos-container");
  const filtersEl = document.getElementById("repo-filters");
  if (!container || !filtersEl) return;

  try {
    const rawRepos = await fetchRepos(config.organization);
    const dojoRepos = filterDojoRepositories(rawRepos, config.ignoredRepositories);

    if (dojoRepos.length === 0) {
      filtersEl.replaceChildren();
      renderStarterKatas(
        container,
        config,
        "assim que os primeiros repositórios de katas forem criados na organização, eles aparecerão automaticamente aqui. Enquanto isso, veja sugestões de desafios para começar:"
      );
      return;
    }

    const languages = extractLanguages(dojoRepos);
    let activeLang = "Todos";

    const renderList = () => {
      const filtered = filterRepositoriesByLanguage(dojoRepos, activeLang);
      container.replaceChildren(...filtered.map(createRepoCard));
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
      config,
      "não foi possível consultar a API do GitHub agora. Confira os katas sugeridos abaixo ou acesse diretamente a organização:"
    );
  }
}
