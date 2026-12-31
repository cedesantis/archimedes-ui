import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  function createApp(): ComponentFixture<App> {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture;
  }

  async function submitQuestion(fixture: ComponentFixture<App>, question: string) {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector<HTMLTextAreaElement>('#question-input')!;

    await fixture.whenStable();
    input.value = question;
    input.dispatchEvent(new Event('input'));
    compiled
      .querySelector<HTMLFormElement>('.composer')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    return httpTestingController.expectOne('/api/agent/chat');
  }

  it('renders the agent endpoint and leaves chat ready for a prompt', () => {
    const fixture = createApp();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Good morning, Chris');
    expect(compiled.textContent).toContain('Agent API');
    expect(compiled.textContent).toContain('POST /api/agent/chat');
    expect(compiled.querySelector<HTMLTextAreaElement>('#question-input')?.disabled).toBe(false);
    httpTestingController.expectNone('/api/agent/chat');
  });

  it('posts a prompt and renders the agent answer', async () => {
    const fixture = createApp();
    const compiled = fixture.nativeElement as HTMLElement;
    const request = await submitQuestion(fixture, 'Who are the customers in Seattle?');

    expect(request.request.method).toBe('POST');
    expect(request.request.body.prompt).toContain('Who are the customers in Seattle?');
    expect(request.request.body.prompt).toContain('use a Markdown table');
    expect(compiled.textContent).toContain('The agent is thinking');

    request.flush({
      answer:
        'Found 2 customers:\n\n| Name | City |\n| --- | --- |\n| Jordan Lee | Seattle |\n| Robin Chen | Seattle |',
    });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Found 2 customers:');
    expect(compiled.querySelector('table')?.textContent).toContain('Jordan Lee');
    expect(compiled.querySelectorAll('thead th').length).toBe(2);
  });

  it('displays an agent endpoint error in the conversation', async () => {
    const fixture = createApp();
    const compiled = fixture.nativeElement as HTMLElement;
    const request = await submitQuestion(fixture, 'Find customers in Seattle');

    request.flush(
      { message: 'Agent unavailable.' },
      { status: 503, statusText: 'Service Unavailable' },
    );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Agent request failed');
    expect(compiled.textContent).toContain('HTTP 503');
  });
});
