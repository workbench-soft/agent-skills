import { expect } from "vitest";
import type { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

export async function audit(fixture: Fixture, state: string) {
  await expect.soft(fixture.page, state).toBeAccessible();
  expect(fixture.errors, state).toEqual([]);
}

export async function exerciseControls(fixture: Fixture) {
  const { page, api } = fixture;
  await page.getByRole("button", { name: "Play", exact: true }).hover();
  await audit(fixture, "play hover");
  await page.getByRole("button", { name: "All 4", exact: true }).focus();
  await page.keyboard.press("Tab");
  expect(
    await page
      .getByRole("button", { name: "English", exact: true })
      .evaluate((node) => node === document.activeElement),
  ).toBe(true);
  await audit(fixture, "keyboard focus");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await fixture.ready();
  expect(
    await page
      .getByRole("button", { name: "English", exact: true })
      .evaluate((node) => node === document.activeElement),
  ).toBe(true);
  await page.getByRole("button", { name: "English", exact: true }).press("Space");
  expect(
    await page
      .getByRole("button", { name: "English", exact: true })
      .evaluate((node) => node === document.activeElement),
  ).toBe(true);
  await fixture.ready();
  expect(api.calls.at(-1)?.body.line).toBe("en");
  await page.locator("#lang").selectOption("en");
  await fixture.ready();
  expect(await page.locator("#voices-summary").textContent()).toBe("All 3 voices");
  await page.getByRole("button", { name: "Men", exact: true }).click();
  await fixture.ready();
  expect(await page.locator("#voices-summary").textContent()).toBe("All 2 voices");
  await audit(fixture, "language and group filters");
  await page.locator("#pitch").focus();
  await page.locator("#pitch").press("ArrowRight");
  expect(await page.locator("#pitch-value").textContent()).toBe("+5 Hz");
  await audit(fixture, "pitch adjustment");

  await page.locator("#voices-button").click();
  expect(await page.locator("#voices-panel").isVisible()).toBe(true);
  await audit(fixture, "expanded voice choices");
  await page.locator("input[type=checkbox][data-id]").first().click();
  expect(await page.locator("#voices-summary").textContent()).toBe("1 of 2 voices");
  await audit(fixture, "partly selected voices");
  await page.locator("#voices-none").click();
  expect(await page.locator("#play").isDisabled()).toBe(true);
  await audit(fixture, "no selected voices");
  await page.locator("#voices-search").fill("unmatched voice");
  expect(await page.locator("input[type=checkbox][data-id]").count()).toBe(0);
  await audit(fixture, "empty search");
  await page.locator("#voices-search").fill("Ava");
  await page.locator("#voices-all").click();
  expect(await page.locator("#voices-summary").textContent()).toBe("1 of 2 voices");
  await audit(fixture, "filtered voice selection");
  await page.keyboard.press("Escape");
  expect(await page.locator("#voices-panel").isVisible()).toBe(false);
  expect(
    await page.locator("#voices-button").evaluate((node) => node === document.activeElement),
  ).toBe(true);
  await page.locator("#play").click();
  await expect.poll(() => api.calls.some((call) => call.path === "/api/play")).toBe(true);
  expect(api.calls.find((call) => call.path === "/api/play")?.body).toMatchObject({
    ids: ["en-US-AvaNeural"],
    pitch: 5,
  });
  api.send({ type: "line", text: "   1  en-US-AvaNeural" });
  await page.locator("#now").filter({ hasText: "1. Ava" }).waitFor();
  await audit(fixture, "playing voice and event log");
  await page.locator("#stop").click();
  await page.locator("#log").filter({ hasText: "Stopped." }).waitFor();
  await expect.poll(() => page.locator("#stop").isDisabled()).toBe(true);
  await audit(fixture, "stopped playback");
  await page.locator("#play").click();
  await expect.poll(() => api.calls.filter((call) => call.path === "/api/play").length).toBe(2);
  api.send({ type: "done" });
  await expect.poll(() => page.locator("#play").isEnabled()).toBe(true);
  await audit(fixture, "completed playback");
}
