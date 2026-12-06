import { expect } from "vitest";
import type { Fixture } from "./voice-reconnect-focus.ts";

export async function startPlayback(fixture: Fixture) {
  const { page } = fixture;
  await fixture.ready();
  await expect.poll(() => page.locator("#play").isEnabled()).toBe(true);
  await page.locator("#play").press("Enter");
  await expect.poll(() => page.locator("#stop").isEnabled()).toBe(true);
}

export async function stopPlayback(fixture: Fixture) {
  await startPlayback(fixture);
  await fixture.page.locator("#stop").press("Enter");
  await expect.poll(() => fixture.page.locator("#play").isEnabled()).toBe(true);
}

export async function completePlayback(fixture: Fixture, focus: string) {
  await startPlayback(fixture);
  await fixture.page.locator(focus).focus();
  fixture.api.send({ type: "done" });
  await expect.poll(() => fixture.page.locator("#play").isEnabled()).toBe(true);
}
