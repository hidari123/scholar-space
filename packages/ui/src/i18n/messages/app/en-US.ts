/**
 * Application messages — English (L2).
 *
 * ⚠️ **Why a separate namespace** ——
 *   `app.*` is used by site configuration (nav, footer, brand taglines),
 * ⚠️ **which follow the site, not the component library**.
 */

export const enUSApp = {
  // ── Brand ─────────────────────────────────────────────
  'app.brand.tagline.main': 'Academic collaboration workspace',
  'app.brand.tagline.slides': 'AI presentation generator',
  'app.brand.tagline.paper': 'Literature search and management',
  'app.brand.tagline.orchestra': 'Research workflow orchestration',
  'app.brand.tagline.community': 'Academic community',
  'app.brand.tagline.identity': 'Sign in',

  // ── Navigation ────────────────────────────────────────
  'app.nav.dashboard': 'Workspace',
  'app.nav.apps': 'Apps',
  'app.nav.projects': 'Projects',
  'app.nav.templates': 'Templates',
  'app.nav.workspace': 'Workspace',
  'app.nav.allProjects': 'All projects',
  'app.nav.recentlyEdited': 'Recently edited',
  'app.nav.sharedWithMe': 'Shared with me',
  'app.nav.library': 'Library',
  'app.nav.myLibrary': 'My library',
  'app.nav.allPapers': 'All papers',
  'app.nav.recentlyRead': 'Recently read',
  'app.nav.collections': 'Collections',
  'app.nav.flows': 'Flows',
  'app.nav.runs': 'Runs',
  'app.nav.workflows': 'Workflows',
  'app.nav.allFlows': 'All workflows',
  'app.nav.running': 'Running',
  'app.nav.failed': 'Failed',
  'app.nav.feed': 'Feed',
  'app.nav.topics': 'Topics',
  'app.nav.guidelines': 'Community guidelines',
  'app.nav.subprojects': 'Sub-apps',

  // ── Footer ────────────────────────────────────────────
  'app.footer.copyright': '© {year} ScholarSpace',
} as const;
