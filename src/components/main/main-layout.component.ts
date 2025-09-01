import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UiStateService } from '../../services/ui-state.service';
import { computed } from '@angular/core';
import { filter, map } from 'rxjs/operators';


@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive]
})
export class MainLayoutComponent {
    authService = inject(AuthService);
    router = inject(Router);
    uiState = inject(UiStateService);

    currentTitle = computed(() => {
        const url = this.router.url;
        if (url.includes('settings')) return 'Settings';
        if (url.includes('chats')) return 'ShadyTalk';
        return 'ShadyTalk';
    });
}