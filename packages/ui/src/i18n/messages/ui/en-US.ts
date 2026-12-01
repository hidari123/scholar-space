/* *
 * UI component messages — English (L2).
 *
 * **Why a separate namespace**——
 *   `common.*` is for business code (Confirm / Cancel / Save…).
 * **`ui.*` is for the components themselves**(Loading / Pull to refresh…),
 *   which business packages should never need.
 *
 * Key spec: <domain>.<section>.<element>[.<state>]
 */

export const enUSUi = {
  // ── Atoms ─────────────────────────────────────────────
  'ui.atom.progress.label': 'Progress',
  'ui.atom.switch.on': 'On',
  'ui.atom.switch.off': 'Off',
  'ui.atom.spinner.loading': 'Loading',

  // ── Controls ──────────────────────────────────────────
  'ui.control.password.show': 'Show password',
  'ui.control.password.hide': 'Hide password',
  'ui.control.dropdown.more': 'More',
  'ui.control.dropzone.hint': 'Drop files here, or click to choose',
  'ui.control.rate.label': 'Rating',
  'ui.control.rate.star': '{count} stars',
  'ui.control.swatch.label': 'Color',

  // ── Composites ────────────────────────────────────────
  'ui.composite.toast.close': 'Close',
  'ui.composite.toast.label': 'Notification',
  'ui.composite.modal.close': 'Close',

  // ── Pages ─────────────────────────────────────────────
  'ui.page.list.empty': 'Nothing here yet',
  'ui.page.dashboard.stats': 'Statistics',

  // ── Site ──────────────────────────────────────────────
  'ui.site.nav.primary': 'Main navigation',
  'ui.site.nav.sidebar': 'Side navigation',
  'ui.site.nav.footer': 'Footer navigation',
  'ui.site.sidebar.collapse': 'Collapse',
  'ui.site.sidebar.expand': 'Expand sidebar',
  'ui.site.user.defaultName': 'Researcher',
  'ui.doc.toc': 'Contents',
  'ui.doc.updatedAt': 'Last updated: {{date}}',
  'ui.command.title': 'Command palette',
  'ui.command.placeholder': 'Search commands…',
  'ui.command.empty': 'No matching commands',
  'ui.sheet.close': 'Close',
  'ui.site.user.login': 'Sign in',
  'ui.site.user.logout': 'Sign out',
  'ui.site.user.theme': 'Theme & appearance',
  'ui.site.user.settings': 'Account settings',
  'ui.site.footer.copyright': '© {year} ScholarSpace',
  'ui.site.command.placeholder': 'Search commands…',
  'ui.site.command.empty': 'No matching commands',
  'ui.site.switcher.label': 'Switch site',

  // ── Mobile ────────────────────────────────────────────
  'ui.mobile.nav.label': 'Bottom navigation',
  'ui.mobile.filter.title': 'Filters',
  'ui.editor.leftPanel': 'Tools',
  'ui.editor.rightPanel': 'Properties',
  'ui.mobile.filter.apply': 'Apply',
  'ui.mobile.filter.reset': 'Reset',
  'ui.mobile.pull.idle': '',
  'ui.mobile.pull.pulling': 'Pull to refresh',
  'ui.mobile.pull.ready': 'Release to refresh',
  'ui.mobile.pull.refreshing': 'Refreshing…',
  'ui.mobile.scroll.loading': 'Loading…',
  'ui.mobile.scroll.end': 'No more items',
  'ui.mobile.carousel.label': 'Carousel',

  // ── Forms ─────────────────────────────────────────────
  'ui.input.required': 'Required',
  'ui.input.optional': 'Optional',
  'ui.input.all': 'All',

  // ── Status ────────────────────────────────────────────
  'ui.status.error.unknown': 'Unknown error',
  'ui.composite.toast.undo': 'Undo',
  'ui.site.command.label': 'Command palette',
} as const;
