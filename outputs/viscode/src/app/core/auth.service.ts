import { Injectable, computed, signal } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);
  readonly ready = signal(false);
  readonly authenticated = computed(() => this.user() !== null);
  readonly role = computed(() => String(this.user()?.app_metadata?.['role'] || 'member'));
  private restorePromise: Promise<void> | null = null;
  constructor(private readonly supabase: SupabaseService) {
    const client = this.supabase.client;
    if (!client) {
      this.ready.set(true);
      return;
    }

    // Keep the UI in sync with PKCE callbacks, token refreshes and cross-tab auth events.
    // The callback stays synchronous to avoid Supabase auth lock contention.
    client.auth.onAuthStateChange((_event, session) => {
      this.user.set(session?.user ?? null);
      this.ready.set(true);
    });
  }

  restoreSession(): Promise<void> {
    if (this.ready()) return Promise.resolve();
    if (this.restorePromise) return this.restorePromise;
    const client = this.supabase.client;
    if (!client) { this.ready.set(true); return Promise.resolve(); }

    // getSession reads the persisted browser session. Do not gate routing on getUser's
    // separate network request: a temporary verification failure must not erase a valid
    // locally restored session and send the user back to /login.
    this.restorePromise = client.auth.getSession()
      .then(({ data, error }) => {
        if (error) this.user.set(null);
        else this.user.set(data.session?.user ?? null);
        this.ready.set(true);
      })
      .catch(() => {
        this.user.set(null);
        this.ready.set(true);
      });
    return this.restorePromise;
  }
  async signIn(email: string, password: string): Promise<void> {
    const { data, error } = await this.requireClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    if (!data.session) throw new Error('Supabase did not return a session. Check your email confirmation settings and confirm the account before signing in.');
    this.user.set(data.session.user); this.ready.set(true);
  }
  async register(email: string, password: string, name: string): Promise<boolean> {
    const redirectTo = `${window.location.origin}/login?returnUrl=%2Fdashboard`;
    const { data, error } = await this.requireClient().auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name }, emailRedirectTo: redirectTo }
    });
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
