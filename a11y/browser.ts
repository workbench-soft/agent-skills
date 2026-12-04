import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium, type Browser } from "playwright";
import { afterAll, beforeAll } from "vitest";
import { startPageServer } from "./server.ts";
import { startServices } from "./services.ts";

let browser: Browser;
let server: Awaited<ReturnType<typeof startPageServer>>;
const assetBase = "https://cdn.jsdelivr.net/npm/@awesome.me/webawesome@3.14.0/";
const assetRoot = resolve("node_modules/@awesome.me/webawesome");
const contentTypes: Record<string, string> = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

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
  await page.route(`${assetBase}**`, async (route) => {
    const path = resolve(
      assetRoot,
      decodeURIComponent(route.request().url().slice(assetBase.length)),
    );
    if (!path.startsWith(assetRoot + sep)) throw new Error("Invalid Web Awesome asset path");
    await route.fulfill({
      body: await readFile(path),
      contentType: contentTypes[extname(path)],
      headers: { "access-control-allow-origin": "*" },
    });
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
        await page.evaluate(async () => {
          const components = Array.from(document.querySelectorAll("wa-tree,wa-tree-item"));
          await Promise.all(components.map((node) => customElements.whenDefined(node.localName)));
          await Promise.all(
            components.map(
              (node) => (node as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete,
            ),
          );
        });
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
