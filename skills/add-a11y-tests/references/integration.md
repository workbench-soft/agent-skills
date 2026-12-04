# Matcher integration

The agent MUST read the installed package's README and the target runner setup. The examples below use the released APIs; imports and matcher types MUST match the repo's runner.

## DOM tests

The existing frontend setup MUST register the DOM matcher with the repo's axe dependency:

```ts
import axe from "axe-core";
import { expect } from "vitest";
import { domMatchers } from "@workbench-soft/accessibility-checks";
expect.extend(domMatchers(axe));
```

The generated test MUST render through the existing fixture before asserting:

```ts
it("is accessible", async () => {
  render(<RealComponent />);
  await expect(document.body).toBeAccessible();
});
```

The agent MUST retain the runner's cleanup and restore fake clocks or global mocks. DOM checks MUST be paired with real browser coverage for contrast.

## Server-rendered tests

The agent MUST use `createSsrHarness` from `@workbench-soft/accessibility-checks/ssr` when the existing test runs in Node. The harness MUST receive the repo's JSDOM constructor and axe source read from the installed package file.

```ts
const harness = createSsrHarness(JSDOM, axeSource);
expect.extend(harness.matchers);
afterEach(() => harness.cleanup());
```

The dedicated test MUST pass the actual rendered markup to the owned document:

```ts
it("is accessible", async () => {
  const document = harness.render(renderToStaticMarkup(<RealComponent />));
  await expect(document.body).toBeAccessible();
});
```

Full documents MUST retain their authored title, language and body. The agent MUST use the existing renderer for Astro or other frameworks and MUST NOT replace application globals to make SSR pass.

## Browser tests

The actual browser fixture MUST extend its runner's expect with the shared browser matcher:

```ts
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { browserMatchers } from "@workbench-soft/accessibility-checks";
const scan = (page: Page, options: Parameters<AxeBuilder["options"]>[0]) =>
  new AxeBuilder({ page }).options(options).analyze();
```

The runner MUST register this typed scanner with `expect.extend(browserMatchers<Page>(scan))`. Its matcher declaration MUST extend the runner's assertion interface as documented by the installed package.

The agent MAY select the released `axeSource` export from `@workbench-soft/accessibility-checks/axe-source` when its verified corrections are required. It MUST preserve audit options and MUST NOT patch installed dependency files.

The fixture MUST load the production build, styles, fonts and assets. It MUST wait for an observable ready state before the matcher settles the page, use supported reduced motion and close owned resources on failures.

A suite MUST make an unconditional first audit before any state loop. Further scans SHOULD cover useful menus, dialogs, hover, focus, validation and service failures. Unknown requests, missing resources and unexpected browser errors MUST fail.
