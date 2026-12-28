import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

declare global {
  interface Window { __IWM_CONFIG__?: { supabaseUrl?: string; supabaseAnonKey?: string } }
}

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient | null;
  constructor() {
    const config = window.__IWM_CONFIG__;
    this.client = config?.supabaseUrl && config.supabaseAnonKey
      ? createClient(config.supabaseUrl, config.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
      : null;
  }
}
