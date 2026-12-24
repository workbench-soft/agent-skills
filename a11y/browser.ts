import { chromium, type Browser, type Page } from "playwright";
import { afterAll, afterEach, beforeAll, beforeEach, expect, inject } from "vitest";
import { startPageServer } from "./server.ts";
import { startServices } from "./services.ts";

export type Services = Awaited<ReturnType<typeof startServices>>;

declare module "vitest" {
  interface ProvidedContext {
    theme: "light" | "dark";
  }
  interface TestContext {
    page: Page;
    api: Services;
  }
}

let browser: Browser;
let server: Awaited<ReturnType<typeof startPageServer>>;
beforeAll(async () => {
  server = await startPageServer();
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  });
});
afterAll(async () => {
  await browser?.close();
  server?.close();
});

let errors: string[] = [];
let close = async () => {};
// Each test gets its own blank page and services. The suite opens the page itself.
beforeEach(async (context) => {
  errors = [];
  const api = await startServices(server.origin);
  close = api.close;
  const browserContext = await browser.newContext({
    baseURL: server.origin,
    colorScheme: inject("theme"),
    reducedMotion: "reduce",
  });
  close = async () => {
    await browserContext.close();
    await api.close();
  };
  const page = await browserContext.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    // A deliberate HTTP failure still exercises the page's real error handler.
    const url = message.location().url;
    const path = url && new URL(url).pathname;
    if (path && api.errors.has(path) && message.text().startsWith("Failed to load resource:"))
      return;
    errors.push(`${message.text()} (${url})`);
  });
  await page.route("**/*", (route) => {
    const target = new URL(route.request().url());
    if ([new URL(server.origin).origin, api.origin].includes(target.origin))
      return route.continue();
    errors.push(`Unexpected external request: ${target.origin}`);
    return route.abort();
  });
  await page.route("**/api/**", (route) =>
    route.continue({ url: api.origin + new URL(route.request().url()).pathname }),
  );
  context.page = page;
  context.api = api;
});
afterEach(async () => {
  try {
    expect(errors).toEqual([]);
  } finally {
    await close();
    close = async () => {};
  }
});
