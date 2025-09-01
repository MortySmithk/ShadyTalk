import { Routes } from '@angular/router';
import { WelcomeComponent } from './components/welcome/welcome.component';
import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { CreateProfileComponent } from './components/create-profile/create-profile.component';
import { MainLayoutComponent } from './components/main/main-layout.component';
import { ChatsComponent } from './components/chats/chats.component';
import { SettingsComponent } from './components/settings/settings.component';
import { authGuard } from './guards/auth.guard';
import { ChatComponent } from './components/chat/chat.component';

export const APP_ROUTES: Routes = [
  { path: '', redirectTo: 'welcome', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'create-profile', component: CreateProfileComponent, canActivate: [authGuard] },
  {
    path: 'app',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'chats', pathMatch: 'full' },
      { path: 'chats', component: ChatsComponent },
      { path: 'settings', component: SettingsComponent },
      { path: 'chat/:uid', component: ChatComponent }
    ]
  },
  { path: '**', redirectTo: 'welcome' } 
];