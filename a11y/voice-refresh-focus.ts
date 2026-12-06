import { expect } from "vitest";
import type { openVoicePage } from "./browser.ts";
import { voices } from "./service-data.ts";

export type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

export async function refreshWhileFocused(fixture: Fixture, selector: string) {
  const { page, api } = fixture;
  await fixture.ready();
  api.setVoices(voices.filter((voice) => voice.id !== "ru-RU-SvetlanaNeural"));
  const held = Promise.withResolvers<void>();
  await page.route("**/api/voices", async (route) => {
    await held.promise;
    await route.fallback();
  });
  try {
    await page.getByRole("button", { name: "English", exact: true }).press("Space");
    await page.locator("#voices-button").press("Enter");
    await page.locator(selector).focus();
    expect(await page.locator(selector).evaluate((node) => node === document.activeElement)).toBe(
      true,
    );
    expect(await page.locator("#voices-list").getAttribute("aria-busy")).toBe("true");
  } finally {
    held.resolve();
  }
  await fixture.ready();
  expect(await page.locator("#voices-summary").textContent()).toBe("All 4 voices");
}

export async function expectFocus(fixture: Fixture, selector: string) {
  expect(
    await fixture.page.locator(selector).evaluate((node) => node === document.activeElement),
  ).toBe(true);
}
