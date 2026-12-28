import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

type AuthMode = 'login' | 'register' | 'reset' | 'update';

@Component({
  standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-card">
        <a class="brand auth-brand" routerLink="/welcome"><span class="brand-mark">⌂</span><span>IWM<small>The Architecture Of Unwavering Trust</small></span></a>
        <div class="page-kicker">SECURE ACCOUNT</div>
        <h1>{{ mode() === 'login' ? 'Welcome back' : mode() === 'register' ? 'Create your account' : mode() === 'update' ? 'Choose a new password' : 'Reset your password' }}</h1>
        <p class="auth-lede">{{ mode() === 'login' ? 'Sign in to access your IWM workspace.' : mode() === 'register' ? 'Create an account to get started with IWM.' : mode() === 'update' ? 'Choose a new password for your IWM account.' : 'We will email you a secure password reset link.' }}</p>
        <form [formGroup]="form" (ngSubmit)="submit()">
          @if (mode() === 'register') { <label class="auth-field">Name<input formControlName="name" autocomplete="name" required></label> }
          @if (mode() !== 'update') { <label class="auth-field">Email<input formControlName="email" type="email" autocomplete="email" required></label> }
          @if (mode() !== 'reset') { <label class="auth-field">{{ mode() === 'update' ? 'New password' : 'Password' }}<input formControlName="password" type="password" [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'" minlength="8" required></label> }
          @if (message()) { <p class="auth-message" role="status">{{ message() }}</p> }
          @if (error()) { <p class="auth-error" role="alert">{{ error() }}</p> }
          <button class="btn btn-primary auth-submit" type="submit" [disabled]="form.invalid || busy()">{{ busy() ? 'Please wait…' : mode() === 'login' ? 'Sign in' : mode() === 'register' ? 'Create account' : mode() === 'update' ? 'Save new password' : 'Send reset link' }}</button>
        </form>
        <div class="auth-links">
          @if (mode() === 'login') { <a routerLink="/forgot-password" [queryParams]="route.snapshot.queryParams">Forgot password?</a><span>New to IWM? <a routerLink="/register" [queryParams]="route.snapshot.queryParams">Create an account</a></span> }
          @if (mode() === 'register') { <span>Already registered? <a routerLink="/login" [queryParams]="route.snapshot.queryParams">Sign in</a></span> }
          @if (mode() === 'reset' || mode() === 'update') { <a routerLink="/login" [queryParams]="route.snapshot.queryParams">Return to sign in</a> }
        </div>
      </section>
    </main>
  `
})
export class AuthPageComponent {
  readonly mode = signal<AuthMode>('login');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true })
  });
  constructor(private readonly auth: AuthService, private readonly route: ActivatedRoute, private readonly router: Router) {
    this.route.data.subscribe(data => {
      const mode = (data['mode'] as AuthMode) || 'login'; this.mode.set(mode);
      const password = this.form.controls.password;
      password.setValidators(mode === 'reset' ? [] : [Validators.required, Validators.minLength(8)]);
      this.form.controls.name.setValidators(mode === 'register' ? [Validators.required, Validators.minLength(2)] : []);
      this.form.controls.email.setValidators(mode === 'update' ? [] : [Validators.required, Validators.email]);
      password.updateValueAndValidity(); this.form.controls.name.updateValueAndValidity(); this.form.controls.email.updateValueAndValidity();
      if (mode === 'login' || mode === 'register') {
        void this.auth.restoreSession().then(() => {
          if (this.auth.authenticated()) {
            void this.router.navigateByUrl(this.returnDestination());
          }
        });
      }
    });
  }
  async submit(): Promise<void> {
    this.error.set(''); this.message.set(''); this.busy.set(true);
    const { name, email, password } = this.form.getRawValue();
    try {
      if (this.mode() === 'reset') { await this.auth.requestPasswordReset(email, this.returnDestination()); this.message.set('If an account exists for this address, a reset link has been sent.'); return; }
      if (this.mode() === 'update') { await this.auth.updatePassword(password); this.message.set('Password updated. Opening your workspace…'); await this.router.navigateByUrl(this.returnDestination()); return; }
      if (this.mode() === 'register') {
        const signedIn = await this.auth.register(email, password, name, this.returnDestination());
        if (!signedIn) { this.message.set('Check your email to confirm your account. You’ll return to where you left off after confirmation.'); return; }
      } else await this.auth.signIn(email, password);
      await this.router.navigateByUrl(this.returnDestination());
    } catch (error) { this.error.set(error instanceof Error ? error.message : 'Sign-in failed. Please try again.'); }
    finally { this.busy.set(false); }
  }
  private returnDestination(): string {
    const requested = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
    if (!requested.startsWith('/') || requested.startsWith('//') || /^\/(?:login|register|forgot-password|reset-password)(?:[/?#]|$)/.test(requested)) return '/dashboard';
    return requested;
  }
}
