import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AnswerTable, ChatMessage } from './models/chat-message';

interface AgentChatResponse {
  answer: string;
}

@Injectable({ providedIn: 'root' })
export class DataChatService {
  private readonly http = inject(HttpClient);

  async answerQuestion(prompt: string): Promise<Omit<ChatMessage, 'role'>> {
    const response = await firstValueFrom(
      this.http.post<unknown>('/api/agent/chat', {
        prompt: `${prompt}\n\nKeep the answer concise. When presenting multiple records, use a Markdown table.`,
      }),
    );

    if (!isAgentChatResponse(response)) {
      throw new Error(
        'The agent endpoint returned an invalid response; expected an answer string.',
      );
    }

    if (!response.answer.trim()) {
      throw new Error('The agent endpoint returned an empty answer.');
    }

    const parsedAnswer = parseMarkdownTable(response.answer);
    return {
      title: 'Agent response',
      text: parsedAnswer.text,
      ...(parsedAnswer.table ? { table: parsedAnswer.table } : {}),
    };
  }
}

function parseMarkdownTable(answer: string): { text: string; table?: AnswerTable } {
  const lines = answer.split(/\r?\n/);

  for (let index = 0; index < lines.length - 1; index++) {
    const headers = parseMarkdownRow(lines[index]);
    const separators = parseMarkdownRow(lines[index + 1]);
    if (
      !headers ||
      !separators ||
      headers.length !== separators.length ||
      !separators.every((cell) => /^:?-{3,}:?$/.test(cell))
    ) {
      continue;
    }

    const rows: string[][] = [];
    let end = index + 2;
    while (end < lines.length) {
      const row = parseMarkdownRow(lines[end]);
      if (!row || row.length !== headers.length) break;
      rows.push(row);
      end++;
    }

    return {
      text: [...lines.slice(0, index), ...lines.slice(end)]
        .filter((line) => !/^```(?:markdown|md)?\s*$/i.test(line.trim()))
        .join('\n')
        .trim(),
      table: { headers, rows },
    };
  }

  return { text: answer };
}

function parseMarkdownRow(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return null;

  const source = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cell = '';

  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '\\' && source[index + 1] === '|') {
      cell += '|';
      index++;
    } else if (character === '|') {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
  }

  cells.push(cell.trim());
  return cells;
}

function isAgentChatResponse(value: unknown): value is AgentChatResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'answer' in value &&
    typeof value['answer'] === 'string'
  );
}
