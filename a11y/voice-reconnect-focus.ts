import { expect } from "vitest";
import type { openVoicePage } from "./browser.ts";

export type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

export async function reconnectWithFocus(fixture: Fixture, playing: boolean, focus: string) {
  const { page, api } = fixture;
  await fixture.ready();
  await expect.poll(() => page.locator("#play").isEnabled()).toBe(true);
  if (playing) {
    await page.locator("#play").press("Enter");
    await expect.poll(() => page.locator("#stop").isEnabled()).toBe(true);
  }
  api.disconnect();
  const recheck = page.locator("#recheck");
  await recheck.waitFor({ state: "visible" });
  await page.locator(focus).focus();
  api.reconnect();
  await recheck.waitFor({ state: "hidden" });
}

export async function expectFocus(fixture: Fixture, selector: string) {
  const control = fixture.page.locator(selector);
  expect(await control.evaluate((node) => node === document.activeElement)).toBe(true);
}
