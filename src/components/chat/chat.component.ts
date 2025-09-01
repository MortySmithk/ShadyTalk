import { Component, ChangeDetectionStrategy, inject, signal, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription, combineLatest, of, switchMap } from 'rxjs';

import { UiStateService } from '../../services/ui-state.service';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { ChatService } from '../../services/chat.service';
import { ImageUploadService } from '../../services/image-upload.service';
import { FirebaseService } from '../../services/firebase.service';

import { UserProfile, ChatMessage } from '../../models/user.model';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styles: [':host { display: block; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  providers: [DatePipe]
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  private route = inject(ActivatedRoute);
  private uiState = inject(UiStateService);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private chatService = inject(ChatService);
  private imageUploadService = inject(ImageUploadService);
  private firebaseService = inject(FirebaseService);

  private subscriptions = new Subscription();
  
  chatPartner = signal<UserProfile | null>(null);
  messages = signal<ChatMessage[]>([]);
  chatId: string | null = null;
  newMessage = '';
  currentUserId = this.authService.currentUser()?.uid;
  isUploading = signal(false);

  ngOnInit() {
    this.uiState.setHeaderVisibility(false);

    const chatSub = this.route.paramMap.pipe(
      switchMap(params => {
        const partnerUid = params.get('uid');
        if (!partnerUid || !this.currentUserId) {
          // If there's no partner UID or current user, return an empty stream
          return of([null, [] as ChatMessage[]] as [UserProfile | null, ChatMessage[]]);
        }
        
        this.chatId = this.chatService.getChatId(this.currentUserId, partnerUid);
        
        // Combine streams for partner info and real-time messages
        const partner$ = this.userService.getUser(partnerUid);
        const messages$ = this.chatService.getMessages(this.chatId);

        return combineLatest([partner$, messages$]);
      })
    ).subscribe(([partner, messages]) => {
      this.chatPartner.set(partner);
      this.messages.set(messages);
    });

    this.subscriptions.add(chatSub);
  }

  ngOnDestroy() {
    this.uiState.setHeaderVisibility(true);
    this.subscriptions.unsubscribe();
  }
  
  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  async sendMessage() {
    const partner = this.chatPartner();
    if (!this.newMessage.trim() || !this.chatId || !this.currentUserId || !partner) return;

    const message: ChatMessage = {
      senderId: this.currentUserId,
      text: this.newMessage,
      timestamp: this.firebaseService.FieldValue.serverTimestamp(),
    };

    try {
      await this.chatService.sendMessage(this.chatId, message, [this.currentUserId, partner.uid]);
      this.newMessage = '';
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const partner = this.chatPartner();
    if (input.files && input.files[0] && this.chatId && this.currentUserId && partner) {
      const file = input.files[0];
      this.isUploading.set(true);
      const uploadSub = this.imageUploadService.uploadImage(file).subscribe({
        next: (url) => {
          this.chatService.sendImage(this.chatId!, this.currentUserId, url, [this.currentUserId, partner.uid])
            .finally(() => this.isUploading.set(false));
        },
        error: (err) => {
          console.error('Image upload failed', err);
          this.isUploading.set(false);
        }
      });
      this.subscriptions.add(uploadSub);
      input.value = ''; // Reset file input
    }
  }
  
  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}