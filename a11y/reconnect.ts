import { expect } from "vitest";
import { audit } from "./controls.ts";
import type { openVoicePage } from "./browser.ts";
export async function exerciseReconnect(fixture: Awaited<ReturnType<typeof openVoicePage>>) {
  const { page, api } = fixture;
  await page.locator("#play").click();
  await expect.poll(() => page.locator("#stop").isEnabled()).toBe(true);
  api.disconnect();
  await page.locator("#status").filter({ hasText: "unknown" }).waitFor();
  await audit(fixture, "disconnected playback with recovery");
  api.finishSilently();
  api.reconnect();
  await expect.poll(() => page.locator("#play").isEnabled()).toBe(true);
  expect(await page.locator("#stop").isDisabled()).toBe(true);
  await audit(fixture, "reconnected after missed completion");
}
