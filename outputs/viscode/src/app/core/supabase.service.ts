import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from './supabase-config.generated';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient | null;
  constructor() {
    this.client = SUPABASE_CONFIG.url && SUPABASE_CONFIG.publicKey
      ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publicKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
      : null;
  }
}
