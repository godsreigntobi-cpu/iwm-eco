import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''
};
const target = fileURLToPath(new URL('../public/runtime-config.js', import.meta.url));
await writeFile(target, `window.__IWM_CONFIG__ = ${JSON.stringify(config)};\n`, 'utf8');
