import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true, imports: [RouterLink],
  template: `<main class="public-home"><header class="public-header"><a class="brand" routerLink="/welcome"><span class="brand-mark">⌂</span><span>IWM<small>The Architecture Of Unwavering Trust</small></span></a><a class="btn" routerLink="/login">Sign in</a></header><section class="public-hero"><div><div class="page-kicker">PROPERTY · PEOPLE · PLACE</div><h1>Make your next move with confidence.</h1><p>Explore property opportunities and connect with creative professionals across the IWM network.</p><div class="head-actions"><a class="btn btn-primary" routerLink="/login">Open your workspace</a><a class="btn" routerLink="/public/properties/IWM-1042">View a property</a></div></div><img src="https://images.unsplash.com/photo-1744907895363-d351aa6019ef?auto=format&fit=crop&w=1800&q=86" alt="Aerial view of a coastal city"></section></main>`
})
export class PublicHomeComponent {}
