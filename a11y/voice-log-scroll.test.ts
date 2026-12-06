import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function receiveEvents(fixture: Fixture) {
  const { page, api } = fixture;
  await page.setViewportSize({ width: 390, height: 320 });
  await fixture.ready();
  await page.locator("#pitch").focus();
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let index = 1; index <= 25; index++) {
    api.send({ type: "line", text: `Event ${index}` });
  }
  await page.locator("#log li").last().filter({ hasText: "Event 25" }).waitFor({ state: "attached" });
}

async function expectStableViewport(fixture: Fixture) {
  expect(await fixture.page.evaluate(() => window.scrollY)).toBe(0);
  expect(
    await fixture.page.locator("#pitch").evaluate((node) => node === document.activeElement),
  ).toBe(true);
  expect(
    await fixture.page
      .locator("#log")
      .evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop),
  ).toBeLessThanOrEqual(1);
}

describe("Receive playback events in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await receiveEvents(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("follows the log without moving the page or focus", async () => {
    await expectStableViewport(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Receive playback events in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await receiveEvents(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("follows the log without moving the page or focus", async () => {
    await expectStableViewport(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
