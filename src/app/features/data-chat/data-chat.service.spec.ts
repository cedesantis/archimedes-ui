import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DataChatService } from './data-chat.service';

describe('DataChatService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('posts a prompt and returns the agent answer', async () => {
    const service = TestBed.inject(DataChatService);
    const answerPromise = service.answerQuestion('Summarize the customer directory.');
    const request = httpTestingController.expectOne('/api/agent/chat');

    expect(request.request.method).toBe('POST');
    expect(request.request.body.prompt).toContain('Summarize the customer directory.');
    expect(request.request.body.prompt).toContain('use a Markdown table');

    request.flush({ answer: 'There are customers in the directory.' });

    await expect(answerPromise).resolves.toEqual({
      title: 'Agent response',
      text: 'There are customers in the directory.',
    });
  });

  it('parses Markdown data into table columns and rows', async () => {
    const service = TestBed.inject(DataChatService);
    const answerPromise = service.answerQuestion('Who are the customers in Seattle?');
    httpTestingController.expectOne('/api/agent/chat').flush({
      answer:
        'Found 2 customers:\n\n| Name | City |\n| :--- | ---: |\n| Jordan Lee | Seattle |\n| Robin Chen | Seattle |',
    });

    await expect(answerPromise).resolves.toMatchObject({
      text: 'Found 2 customers:',
      table: {
        headers: ['Name', 'City'],
        rows: [
          ['Jordan Lee', 'Seattle'],
          ['Robin Chen', 'Seattle'],
        ],
      },
    });
  });

  it('rejects invalid and empty agent responses', async () => {
    const service = TestBed.inject(DataChatService);
    const invalidPromise = service.answerQuestion('First prompt');
    httpTestingController.expectOne('/api/agent/chat').flush({ answer: 42 });
    await expect(invalidPromise).rejects.toThrow('expected an answer string');

    const emptyPromise = service.answerQuestion('Second prompt');
    httpTestingController.expectOne('/api/agent/chat').flush({ answer: '  ' });
    await expect(emptyPromise).rejects.toThrow('empty answer');
  });
});
