import { Component, computed, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { AuthActionService } from '../core/auth-action.service';

@Component({
  selector: 'iwm-shell', standalone: true, imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <aside class="sidebar" [class.open]="menuOpen()">
        <a class="brand" routerLink="/dashboard"><span class="brand-mark">⌂</span><span>IWM<small>The Architecture Of Unwavering Trust</small></span></a>
        <div class="workspace-label">WORKSPACE</div>
        <nav class="main-nav">
          <a class="nav-link" routerLink="/dashboard" routerLinkActive="active"><span class="nav-icon">⌂</span>Overview</a>
          <a class="nav-link" routerLink="/properties" routerLinkActive="active"><span class="nav-icon">▦</span>Properties</a>
          <a class="nav-link" routerLink="/saved" routerLinkActive="active"><span class="nav-icon">♡</span>Saved & compare</a>
          <a class="nav-link" routerLink="/creative" routerLinkActive="active"><span class="nav-icon">✳</span>Creative hub</a>
          <a class="nav-link" routerLink="/projects" routerLinkActive="active"><span class="nav-icon">▤</span>Projects</a>
          <a class="nav-link" routerLink="/bookings" routerLinkActive="active"><span class="nav-icon">▦</span>Bookings</a>
          <a class="nav-link" routerLink="/messages" routerLinkActive="active"><span class="nav-icon">▧</span>Messages</a>
          <a class="nav-link" routerLink="/calendar" routerLinkActive="active"><span class="nav-icon">▦</span>Calendar</a>
          <div class="nav-divider"></div><div class="workspace-label">MANAGE</div>
          <a class="nav-link" routerLink="/rentals" routerLinkActive="active"><span class="nav-icon">⌑</span>Rentals & maintenance</a>
          <a class="nav-link" routerLink="/records" routerLinkActive="active"><span class="nav-icon">▤</span>Inspections & passport</a>
          <a class="nav-link" routerLink="/negotiations" routerLinkActive="active"><span class="nav-icon">⇄</span>Offers & negotiations</a>
          <a class="nav-link" routerLink="/insights" routerLinkActive="active"><span class="nav-icon">⌁</span>Intelligence & trust</a>
          <a class="nav-link" routerLink="/support" routerLinkActive="active"><span class="nav-icon">◌</span>Support & integrations</a>
          @if (canSeeFinance()) { <a class="nav-link" routerLink="/finance" routerLinkActive="active"><span class="nav-icon">◈</span>Financial activity</a> }
          @if (auth.role() === 'admin') { <a class="nav-link" routerLink="/admin" routerLinkActive="active"><span class="nav-icon">⚙</span>Admin centre</a> }
        </nav>
        <div class="sidebar-bottom">
          @if (auth.authenticated()) {
            <a class="nav-link" routerLink="/settings" routerLinkActive="active"><span class="nav-icon">☷</span>Settings</a>
            <div class="profile-mini"><div class="avatar avatar-sand">{{ initials() }}</div><div><strong>{{ displayName() }}</strong><small>{{ auth.role() }}</small></div><button class="more-btn" type="button" (click)="logout()" aria-label="Sign out">↗</button></div>
          } @else {
            <a class="nav-link" routerLink="/login"><span class="nav-icon">↗</span>Sign in</a>
            <a class="nav-link" routerLink="/register"><span class="nav-icon">＋</span>Create account</a>
          }
        </div>
      </aside>
      <main class="main-area">
        <header class="topbar"><button class="mobile-menu" type="button" (click)="toggleMenu()" aria-label="Open navigation">☰</button><div class="crumb"><span>Workspace</span><b>/</b><strong>{{ pageTitle() }}</strong></div><div class="top-actions"><button class="motion-toggle" [class.is-on]="motionOn()" [attr.aria-pressed]="motionOn()" type="button" (click)="toggleMotion()">Motion <i></i></button><button class="top-avatar" type="button" routerLink="/settings">{{ initials() }}</button></div></header>
        <div class="content"><router-outlet /></div>
      </main>
    </div>
  `
})
export class AppShellComponent {
  readonly menuOpen = signal(false);
  readonly motionOn = signal(localStorage.getItem('iwm-angular-motion') !== 'off');
  readonly displayName = computed(() => String(this.auth.user()?.user_metadata?.['name'] || this.auth.user()?.email?.split('@')[0] || 'IWM member'));
  readonly initials = computed(() => this.displayName().split(/\s+/).map(part => part[0] || '').slice(0, 2).join('').toUpperCase());
  readonly canSeeFinance = computed(() => ['admin', 'agent', 'owner'].includes(this.auth.role()));
  readonly pageTitle = computed(() => this.router.url.split('?')[0].split('/').filter(Boolean).at(-1)?.replace(/[-_]/g, ' ') || 'Overview');
  constructor(readonly auth: AuthService, private readonly router: Router, private readonly authActions: AuthActionService) {
    this.applyMotion();
  }
  toggleMenu(): void { this.menuOpen.update(value => !value); }
  async toggleMotion(): Promise<void> {
    if (!await this.authActions.requireSession(this.router.url, 'register')) return;
    this.motionOn.update(value => !value); localStorage.setItem('iwm-angular-motion', this.motionOn() ? 'on' : 'off'); this.applyMotion();
  }
  private applyMotion(): void { document.body.classList.toggle('motion-enabled', this.motionOn()); document.body.classList.toggle('motion-off', !this.motionOn()); }
  async logout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
