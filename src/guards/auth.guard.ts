
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map } from 'rxjs/operators';
import { effect, signal, untracked } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoading()) {
    // If auth state is still resolving, wait for it.
    // This is a simplified approach. A more robust solution might use a resolver.
    return new Promise(resolve => {
        const eff = effect(() => {
            if (!authService.isLoading()) {
                untracked(() => {
                   if (authService.currentUser()) {
                       resolve(true);
                   } else {
                       router.navigate(['/welcome']);
                       resolve(false);
                   }
                });
                eff.destroy();
            }
        });
    });
  }

  if (authService.currentUser()) {
    return true;
  }

  router.navigate(['/welcome']);
  return false;
};
