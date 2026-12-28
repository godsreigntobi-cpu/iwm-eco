import { CanActivateChildFn, CanActivateFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

async function decide(auth: AuthService, router: Router, url: string, roles?: string[]): Promise<boolean | UrlTree> {
  await auth.restoreSession();
  if (!auth.authenticated()) return router.createUrlTree(['/login'], { queryParams: { returnUrl: url } });
  if (roles?.length && !roles.includes(auth.role())) return router.createUrlTree(['/forbidden']);
  return true;
}

export const authGuard: CanActivateFn = (route, state) => decide(inject(AuthService), inject(Router), state.url, route.data['roles'] as string[] | undefined);
export const childAuthGuard: CanActivateChildFn = (route, state) => decide(inject(AuthService), inject(Router), state.url, route.data['roles'] as string[] | undefined);
