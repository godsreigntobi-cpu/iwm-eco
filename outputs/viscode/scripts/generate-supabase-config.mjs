import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const missing = [];
if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) missing.push('NEXT_PUBLIC_SUPABASE_URL');
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  || '';
if (!publicKey) missing.push('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)');

if (process.env.VERCEL === '1' && missing.length) {
  throw new Error(`Missing required Vercel environment variable(s): ${missing.join(', ')}. Add them to the Production environment and redeploy.`);
}

const config = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '',
  publicKey
};
if (process.env.VERCEL === '1' && config.url) {
  let parsedUrl;
  try { parsedUrl = new URL(config.url); } catch { throw new Error('NEXT_PUBLIC_SUPABASE_URL must be a valid absolute URL.'); }
  if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must use https:// or http://.');
  }
}
const target = fileURLToPath(new URL('../src/app/core/supabase-config.generated.ts', import.meta.url));
await writeFile(target, `// Generated at build time. Contains only the public Supabase client key.\nexport const SUPABASE_CONFIG = ${JSON.stringify(config)} as const;\n`, 'utf8');
