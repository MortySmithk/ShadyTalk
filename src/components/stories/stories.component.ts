
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stories',
  templateUrl: './stories.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class StoriesComponent {
  myStory = { name: 'My Story', time: 'Tap to add story update', avatar: 'https://i.pravatar.cc/150?u=me' };
  recentUpdates = [
    { name: 'Alice', time: '15 minutes ago', avatar: 'https://i.pravatar.cc/150?u=alice', seen: false },
    { name: 'Bob', time: '2 hours ago', avatar: 'https://i.pravatar.cc/150?u=bob', seen: false },
  ];
  viewedUpdates = [
    { name: 'Charlie', time: 'Today, 8:12 AM', avatar: 'https://i.pravatar.cc/150?u=charlie', seen: true },
    { name: 'Diana', time: 'Yesterday, 9:45 PM', avatar: 'https://i.pravatar.cc/150?u=diana', seen: true },
  ];
}
