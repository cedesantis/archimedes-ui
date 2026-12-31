import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ChatMessage } from './models/chat-message';
import { ChatConversationComponent } from './components/chat-conversation/chat-conversation.component';
import { ChatWelcomeComponent } from './components/chat-welcome/chat-welcome.component';
import { DatasetOverviewComponent } from './components/dataset-overview/dataset-overview.component';
import { QuestionComposerComponent } from './components/question-composer/question-composer.component';
import { WorkspaceHeaderComponent } from './components/workspace-header/workspace-header.component';
import { WorkspaceSidebarComponent } from './components/workspace-sidebar/workspace-sidebar.component';
import { DataChatService } from './data-chat.service';

@Component({
  imports: [
    ChatConversationComponent,
    ChatWelcomeComponent,
    DatasetOverviewComponent,
    QuestionComposerComponent,
    WorkspaceHeaderComponent,
    WorkspaceSidebarComponent,
  ],
  selector: 'app-data-chat-page',
  templateUrl: './data-chat-page.component.html',
  styleUrl: './data-chat-page.component.css',
})
export class DataChatPageComponent {
  private readonly dataChat = inject(DataChatService);

  protected readonly suggestions = [
    'Who are the customers in Seattle?',
    'Which products have the most orders?',
    'How many orders are processing?',
    'Show orders for Jordan Lee',
  ];
  protected readonly isAsking = signal(false);
  protected readonly messages = signal<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Ask about customers, orders, and products. The backend agent can use its MCP tools to find answers.',
    },
  ]);

  protected async ask(question: string): Promise<void> {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || this.isAsking()) return;

    const pendingMessage: ChatMessage = {
      role: 'assistant',
      text: 'The agent is thinking and may call MCP tools. This can take a few seconds.',
      pending: true,
    };
    this.messages.update((messages) => [
      ...messages,
      { role: 'user', text: trimmedQuestion },
      pendingMessage,
    ]);
    this.isAsking.set(true);
    try {
      const answer = await this.dataChat.answerQuestion(trimmedQuestion);
      this.messages.update((messages) =>
        messages.map((message) =>
          message === pendingMessage ? { role: 'assistant', ...answer } : message,
        ),
      );
    } catch (error: unknown) {
      this.messages.update((messages) =>
        messages.map((message) =>
          message === pendingMessage
            ? {
                role: 'assistant',
                title: 'Agent request failed',
                text: this.describeError(error),
              }
            : message,
        ),
      );
    } finally {
      this.isAsking.set(false);
    }
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.status > 0
        ? `The agent endpoint returned HTTP ${error.status}.`
        : 'Could not connect to the agent endpoint. Check that the backend is running, then retry.';
    }

    return error instanceof Error ? error.message : 'An unknown error occurred.';
  }
}
