import { Injectable, computed, signal } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);
  readonly ready = signal(false);
  readonly authenticated = computed(() => this.user() !== null);
  readonly role = computed(() => String(this.user()?.app_metadata?.['role'] || 'member'));
  private listening = false;
  constructor(private readonly supabase: SupabaseService) {}

  async restoreSession(): Promise<void> {
    if (this.ready()) return;
    const client = this.supabase.client;
    if (!client) { this.ready.set(true); return; }
    try {
      const { data, error } = await client.auth.getSession();
      if (error || !data.session) this.user.set(null);
      else {
        const { data: verified, error: userError } = await client.auth.getUser();
        this.user.set(userError ? null : verified.user);
      }
    } catch { this.user.set(null); }
    this.ready.set(true);
    if (!this.listening) {
      this.listening = true;
      client.auth.onAuthStateChange((_event, session) => { this.user.set(session?.user ?? null); this.ready.set(true); });
    }
  }
  async signIn(email: string, password: string): Promise<void> {
    const { data, error } = await this.requireClient().auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.user.set(data.user); this.ready.set(true);
  }
  async register(email: string, password: string, name: string): Promise<boolean> {
    const { data, error } = await this.requireClient().auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw error;
    this.user.set(data.session?.user ?? null); this.ready.set(true);
    return data.session !== null;
  }
  async requestPasswordReset(email: string): Promise<void> {
    const { error } = await this.requireClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  }
  async updatePassword(password: string): Promise<void> {
    const { data, error } = await this.requireClient().auth.updateUser({ password });
    if (error) throw error;
    this.user.set(data.user); this.ready.set(true);
  }
  async signOut(): Promise<void> {
    try {
      const { error } = await this.requireClient().auth.signOut();
      if (error) throw error;
    } finally { this.user.set(null); this.ready.set(true); }
  }
  private requireClient() {
    if (!this.supabase.client) throw new Error('Supabase is not configured for this deployment.');
    return this.supabase.client;
  }
}
