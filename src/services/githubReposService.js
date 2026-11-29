/**
 * Serviço de leitura de repositórios públicos de uma organização no GitHub.
 */
export async function fetchOrganizationRepos(organization, fetchImpl = fetch) {
  const url = `https://api.github.com/orgs/${encodeURIComponent(
    organization
  )}/repos?sort=updated&per_page=50`;

  const response = await fetchImpl(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (!response.ok) {
    throw new Error(`GitHub API HTTP ${response.status}`);
  }

  return response.json();
}
