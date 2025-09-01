export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  photoURL: string;
  status: string;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  text: string;
  timestamp: any;
  imageUrl?: string;
}

export interface ChatPreview {
  chatId: string;
  partner: UserProfile;
  lastMessage: string;
  lastTimestamp: any;
}