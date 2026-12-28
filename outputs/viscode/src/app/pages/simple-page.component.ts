import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  standalone: true, imports: [RouterLink],
  template: `<section class="page-head"><div><div class="page-kicker">IWM WORKSPACE</div><h1>{{ title() }}</h1><p>{{ description() }}</p></div><div class="head-actions"><a class="btn" routerLink="/dashboard">← Back to overview</a></div></section><div class="panel simple-panel"><div class="empty-state">This workspace area is ready for its connected workflow.</div></div>`
})
export class SimplePageComponent {
  readonly title = signal('Workspace');
  readonly description = signal('');
  private readonly destroyRef = inject(DestroyRef);
  constructor(route: ActivatedRoute) { route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(data => { this.title.set(String(data['title'] || 'Workspace')); this.description.set(String(data['description'] || '')); }); }
}
