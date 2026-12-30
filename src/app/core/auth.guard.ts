
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('fs_token');

  console.log('AUTH GUARD:', state.url);
  console.log('TOKEN:', token ? 'EXISTE' : 'NO EXISTE');

  if (token) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
