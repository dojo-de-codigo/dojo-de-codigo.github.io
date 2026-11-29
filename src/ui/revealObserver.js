/**
 * Animação progressiva de revelação ao rolar a página.
 * Mantém todo conteúdo visível caso JS ou IntersectionObserver não estejam disponíveis.
 */
export function initRevealObserver(selector = ".reveal") {
  const items = document.querySelectorAll(selector);
  if (!items.length) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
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
