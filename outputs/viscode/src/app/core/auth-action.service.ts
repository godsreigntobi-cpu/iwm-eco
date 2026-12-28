import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export type AuthEntryRoute = 'login' | 'register';

@Injectable({ providedIn: 'root' })
export class AuthActionService {
  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  async requireSession(returnUrl = this.router.url, entry: AuthEntryRoute = 'register'): Promise<boolean> {
    await this.auth.restoreSession();
    if (this.auth.authenticated()) return true;

    const safeReturnUrl = this.safeReturnUrl(returnUrl);
    const target = this.router.createUrlTree([`/${entry}`], { queryParams: { returnUrl: safeReturnUrl } });
    await this.router.navigateByUrl(target);
    return false;
  }

  private safeReturnUrl(value: string): string {
    if (!value.startsWith('/') || value.startsWith('//') || /^\/(?:login|register|forgot-password|reset-password)(?:[/?#]|$)/.test(value)) {
      return '/dashboard';
    }
    return value;
  }
}
