/**
 * Next.js config for this site.
 *
 * The shared settings live in the baseline, so this file only declares
 * what actually differs between sites.
 */

import { createNextConfig } from '@scholarspace/conventions/nextjs';

export default createNextConfig({
  siteId: 'REPLACE_ME',
  backendUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8000',
});
