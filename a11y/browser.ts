import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll } from "vitest";
import { startPageServer } from "./server.ts";
import { startServices } from "./services.ts";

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

export async function openVoicePage(colorScheme: "light" | "dark", holdList = false) {
  const api = await startServices(server.origin, holdList);
  const context = await browser.newContext({ colorScheme, reducedMotion: "reduce" });
  const errors: string[] = [];
  const page = await context.newPage();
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
  try {
    await page.goto(server.origin);
    let timeout: NodeJS.Timeout;
    await Promise.race([
      api.connected,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("The EventSource did not connect")), 10_000);
      }),
    ]).finally(() => clearTimeout(timeout));
    return {
      page,
      api,
      errors,
      ready: async () => {
        await page.waitForFunction(
          () => document.querySelector("#voices-summary")?.textContent !== "Loading…",
        );
      },
      close: async () => {
        await context.close();
        await api.close();
      },
    };
  } catch (error) {
    await context.close();
    await api.close();
    throw error;
  }
}
