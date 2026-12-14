import { expect } from "vitest";
import { openVoicePage } from "./browser.ts";
import { audit } from "./controls.ts";

export async function exerciseFailures(theme: "light" | "dark") {
  const empty = await openVoicePage(theme, true);
  try {
    empty.api.setVoices([]);
    empty.api.releaseList();
    await empty.ready();
    expect(await empty.page.locator("#voices-summary").textContent()).toBe("All 0 voices");
    expect(await empty.page.locator("#play").isDisabled()).toBe(true);
    await empty.page.locator("#voices-button").click();
    expect(await empty.page.locator("input[type=checkbox][data-id]").count()).toBe(0);
    await audit(empty, "initially empty voice list");
  } finally {
    await empty.close();
  }
  const fixture = await openVoicePage(theme, true);
  try {
    expect(await fixture.page.locator("#voices-summary").textContent()).toBe("Loading…");
    await audit(fixture, "loading voices");
    fixture.api.errors.add("/api/voices");
    fixture.api.releaseList();
    await fixture.ready();
    await fixture.page.locator("#log").filter({ hasText: "Could not list the voices:" }).waitFor();
    expect(await fixture.page.locator("#play").isDisabled()).toBe(true);
    await audit(fixture, "voice service failure");

    fixture.api.errors.delete("/api/voices");
    await fixture.page.getByRole("button", { name: "Retry loading voices", exact: true }).click();
    await fixture.ready();
    fixture.api.errors.add("/api/play");
    await fixture.page.locator("#play").click();
    await fixture.page.locator("#log").filter({ hasText: "Could not play:" }).waitFor();
    await expect.poll(() => fixture.page.locator("#play").isEnabled()).toBe(true);
    await expect.poll(() => fixture.page.locator("#stop").isDisabled()).toBe(true);
    await audit(fixture, "playback service failure");

    fixture.api.errors.delete("/api/play");
    await fixture.page.locator("#play").click();
    await expect.poll(() => fixture.page.locator("#stop").isEnabled()).toBe(true);
    fixture.api.errors.add("/api/stop");
    await fixture.page.locator("#stop").click();
    await fixture.page.locator("#log").filter({ hasText: "Could not stop:" }).waitFor();
    await audit(fixture, "stop service failure");
  } finally {
    await fixture.close();
  }
}
