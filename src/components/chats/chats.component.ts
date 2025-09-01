import { Component, ChangeDetectionStrategy, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { UserProfile, ChatPreview } from '../../models/user.model';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-chats',
  templateUrl: './chats.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, DatePipe]
})
export class ChatsComponent implements OnInit, OnDestroy {
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private chatService = inject(ChatService);
  private subscriptions = new Subscription();
  
  users = signal<UserProfile[]>([]);
  chats = signal<ChatPreview[]>([]);
  activeTab = signal<'chats' | 'users'>('chats');
  
  ngOnInit() {
    const currentUserId = this.authService.currentUser()?.uid;
    if (!currentUserId) return;

    const usersSub = this.userService.getUsers().subscribe(allUsers => {
      const otherUsers = allUsers.filter(u => u.uid !== currentUserId);
      this.users.set(otherUsers);
    });

    const chatsSub = this.chatService.getChatList(currentUserId).subscribe(chatList => {
      this.chats.set(chatList);
    });

    this.subscriptions.add(usersSub);
    this.subscriptions.add(chatsSub);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  selectTab(tab: 'chats' | 'users') {
    this.activeTab.set(tab);
  }
}