
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-calls',
  templateUrl: './calls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class CallsComponent {
  calls = [
    { name: 'Alice', time: 'Today, 11:30 AM', type: 'incoming', missed: false, avatar: 'https://i.pravatar.cc/150?u=alice' },
    { name: 'Design Team', time: 'Yesterday, 4:05 PM', type: 'outgoing', missed: false, avatar: 'https://i.pravatar.cc/150?u=design' },
    { name: 'Charlie', time: 'Yesterday, 1:15 PM', type: 'incoming', missed: true, avatar: 'https://i.pravatar.cc/150?u=charlie' },
    { name: 'Bob', time: 'Friday, 8:55 AM', type: 'outgoing', missed: false, avatar: 'https://i.pravatar.cc/150?u=bob' },
  ];
}
