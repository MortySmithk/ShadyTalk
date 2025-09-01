import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UiStateService {
  isHeaderVisible = signal(true);

  setHeaderVisibility(isVisible: boolean) {
    this.isHeaderVisible.set(isVisible);
  }
}
