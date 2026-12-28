import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const names = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'];
const missing = names.filter((name) => !process.env[name]?.trim());

if (process.env.VERCEL === '1' && missing.length) {
  throw new Error(`Missing required Vercel environment variable(s): ${missing.join(', ')}. Add them to the Production environment and redeploy.`);
}

const config = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '',
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ''
};
if (process.env.VERCEL === '1' && config.url) {
  let parsedUrl;
  try { parsedUrl = new URL(config.url); } catch { throw new Error('NEXT_PUBLIC_SUPABASE_URL must be a valid absolute URL.'); }
  if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must use https:// or http://.');
  }
}
const target = fileURLToPath(new URL('../src/app/core/supabase-config.generated.ts', import.meta.url));
await writeFile(target, `// Generated at build time. Contains only the public Supabase anon key.\nexport const SUPABASE_CONFIG = ${JSON.stringify(config)} as const;\n`, 'utf8');
