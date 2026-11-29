import { initMobileNav } from "../ui/mobileNav.js";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function initWikiSearch(sections, tocLinks) {
  const searchInput = document.getElementById("wiki-search");
  if (!searchInput || !sections.length) return;

  searchInput.addEventListener("input", () => {
    const query = normalizeText(searchInput.value.trim());
    sections.forEach((section) => {
      const match =
        !query || normalizeText(section.textContent).includes(query);
      section.hidden = !match;
      const tocLink = tocLinks.find(
        (link) => link.getAttribute("href") === `#${section.id}`
      );
      if (tocLink) tocLink.hidden = !match;
    });
  });
}

function initScrollSpy(sections, tocLinks) {
  if (!("IntersectionObserver" in window) || !sections.length || !tocLinks.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeHref = `#${entry.target.id}`;
        tocLinks.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === activeHref
          );
        });
      });
    },
    { rootMargin: "-18% 0px -65% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => observer.observe(section));
}

function initCopyButtons() {
  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent || "");
        const original = button.textContent;
        button.textContent = "Copiado! ✓";
        button.classList.add("is-active");
        window.setTimeout(() => {
          button.textContent = original;
          button.classList.remove("is-active");
        }, 1800);
      } catch {
        // Ignora erro de permissão de clipboard
      }
    });
  });
}

/**
 * Composition Root da página da Wiki (/wiki/).
 */
function bootstrapWikiPage() {
  initMobileNav();
  const sections = Array.from(document.querySelectorAll("[data-wiki-section]"));
  const tocLinks = Array.from(document.querySelectorAll("#wiki-toc a"));
  initWikiSearch(sections, tocLinks);
  initScrollSpy(sections, tocLinks);
  initCopyButtons();
}

bootstrapWikiPage();
