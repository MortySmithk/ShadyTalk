
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-language-select',
  templateUrl: './language-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class LanguageSelectComponent {
  languages = [
    { code: 'en', name: 'English' },
    { code: 'zh', name: '中文 (Mandarin)' },
    { code: 'hi', name: 'हिन्दी (Hindi)' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'ar', name: 'العربية (Arabic)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'ru', name: 'Русский (Russian)' },
    { code: 'pt', name: 'Português' },
    { code: 'id', name: 'Bahasa Indonesia' },
  ];
  selectedLanguage = signal(this.languages[0].code);

  constructor(private router: Router) {}

  selectLanguage(langCode: string) {
    this.selectedLanguage.set(langCode);
  }

  proceed() {
    console.log(`Language selected: ${this.selectedLanguage()}`);
    // In a real app, you would use a translation library and set the language.
    this.router.navigate(['/welcome']);
  }
}
