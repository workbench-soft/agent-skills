import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function readHistory(fixture: Fixture) {
  const { page, api } = fixture;
  await fixture.ready();
  for (let index = 1; index <= 25; index++) {
    api.send({ type: "line", text: `Event ${index}` });
  }
  const log = page.locator("#log");
  await log.locator("li").last().filter({ hasText: "Event 25" }).waitFor({ state: "attached" });
  expect(await log.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
  await log.focus();
  expect(await log.getAttribute("tabindex")).toBe("0");
  await log.press("Home");
  await page.waitForFunction(() => document.querySelector("#log")?.scrollTop === 0);
  api.send({ type: "line", text: "Event 26" });
  await log.locator("li").last().filter({ hasText: "Event 26" }).waitFor({ state: "attached" });
}

async function expectHistory(fixture: Fixture) {
  const log = fixture.page.locator("#log");
  expect(await log.evaluate((node) => node.scrollTop)).toBe(0);
  expect(await log.evaluate((node) => node === document.activeElement)).toBe(true);
  expect(await log.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe("solid");
}

describe("Read earlier playback events in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await readHistory(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("does not jump to the new event", async () => {
    await expectHistory(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Read earlier playback events in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await readHistory(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("does not jump to the new event", async () => {
    await expectHistory(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
