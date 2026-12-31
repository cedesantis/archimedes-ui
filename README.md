# AiAgentApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Agent chat API

The chat posts each prompt as `{"prompt":"..."}` to `/api/agent/chat` and expects a JSON response shaped like `{"answer":"..."}`. It asks the agent to answer concisely and use Markdown tables for multiple records, then renders those tables as HTML. A pending indicator is shown while the backend agent uses its configured Ollama model (Qwen 2.5 3B) and invokes MCP tools server-side; the browser does not connect to MCP or Ollama directly.

When running `npm start`, Angular's dev proxy forwards `/api/**` to `http://localhost:5003`. Keep the backend running before asking a question. In production, configure a same-origin reverse proxy for `/api/agent/chat`. This UI expects a single JSON response, not a stream, so model inference and MCP tool latency are controlled by the backend.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
