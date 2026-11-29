(() => {
  // Menu mobile
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Filtro instantâneo da Wiki (filtra seções e links do índice)
  const searchInput = document.getElementById("wiki-search");
  const sections = Array.from(document.querySelectorAll("[data-wiki-section]"));
  const tocLinks = Array.from(document.querySelectorAll("#wiki-toc a"));

  if (searchInput && sections.length) {
    const normalize = (str) =>
      str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    searchInput.addEventListener("input", () => {
      const query = normalize(searchInput.value.trim());
      sections.forEach((sec) => {
        const match = !query || normalize(sec.textContent || "").includes(query);
        sec.hidden = !match;
        const link = tocLinks.find((a) => a.getAttribute("href") === `#${sec.id}`);
        if (link) link.hidden = !match;
      });
    });
  }

  // Scrollspy no índice lateral
  if ("IntersectionObserver" in window && sections.length && tocLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLinks.forEach((a) => {
              a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Botões de copiar comando
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent || "");
        const prev = btn.textContent;
        btn.textContent = "Copiado! ✓";
        btn.classList.add("is-active");
        setTimeout(() => {
          btn.textContent = prev;
          btn.classList.remove("is-active");
        }, 1800);
      } catch {
        // Fallback silencioso
      }
    });
  });
})();
