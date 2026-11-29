import { SITE_CONFIG } from "../config/site.config.js";
import { fetchOrganizationRepos } from "../services/githubReposService.js";
import { fetchGoogleCalendarEvents } from "../services/googleCalendarService.js";
import { initMobileNav } from "../ui/mobileNav.js";
import { initRevealObserver } from "../ui/revealObserver.js";
import { initAgendaSection } from "../ui/sections/agendaSection.js";
import { renderChannelsSection } from "../ui/sections/channelsSection.js";
import { initReposSection } from "../ui/sections/reposSection.js";

/**
 * Composition Root da página principal (Home).
 */
function bootstrapHomePage() {
  initMobileNav();
  initRevealObserver();
  renderChannelsSection(SITE_CONFIG.links);
  initAgendaSection({
    config: SITE_CONFIG,
    fetchCalendarEvents: fetchGoogleCalendarEvents,
  });
  initReposSection({
    config: SITE_CONFIG,
    fetchRepos: fetchOrganizationRepos,
  });
}

bootstrapHomePage();
