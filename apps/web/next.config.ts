 /* *
 * Next.js config for the main workspace app.
 *
 * The shared settings live in the baseline, so this file only declares
 * what actually differs between sites.
 */

import { createNextConfig } from '../../packages/conventions/nextjs/next.config.base';

export default createNextConfig({
  siteId: 'scholarspace',
  backendUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8000',
});
