import { CanActivateChildFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

async function decide(auth: AuthService, router: Router, url: string, roles?: string[]): Promise<boolean | UrlTree> {
  await auth.restoreSession();
  // Routes are viewable without an account. This guard only applies role checks to
  // signed-in users; mutations are protected separately by AuthActionService.
  if (!auth.authenticated()) return true;
  if (roles?.length && !roles.includes(auth.role())) return router.createUrlTree(['/forbidden']);
  return true;
}

export const childAuthGuard: CanActivateChildFn = (route, state) => decide(inject(AuthService), inject(Router), state.url, route.data['roles'] as string[] | undefined);
