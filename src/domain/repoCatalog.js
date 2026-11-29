/**
 * Domínio puro para filtragem e catalogação dos repositórios de katas da organização.
 */

export function filterDojoRepositories(rawRepos, ignoredNames = []) {
  if (!Array.isArray(rawRepos)) return [];
  const ignored = new Set(ignoredNames);
  return rawRepos.filter(
    (repo) => repo && !repo.archived && !ignored.has(repo.name)
  );
}

export function extractLanguages(repos) {
  if (!Array.isArray(repos)) return [];
  return Array.from(
    new Set(repos.map((repo) => repo.language).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function filterRepositoriesByLanguage(repos, language) {
  if (!Array.isArray(repos)) return [];
  if (!language || language === "Todos") return [...repos];
  return repos.filter((repo) => repo.language === language);
}
