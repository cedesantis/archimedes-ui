import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ChatMessage } from '../../models/chat-message';

@Component({
  selector: 'app-chat-conversation',
  templateUrl: './chat-conversation.component.html',
  styleUrl: './chat-conversation.component.css',
})
export class ChatConversationComponent {
  @Input({ required: true }) messages: ChatMessage[] = [];
  @Input() suggestions: readonly string[] = [];
  @Input() showSuggestions = false;
  @Output() suggestionSelected = new EventEmitter<string>();
}
