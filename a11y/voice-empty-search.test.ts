import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function emptySearch(fixture: Fixture) {
  await fixture.ready();
  await fixture.page.locator("#voices-button").press("Enter");
  await fixture.page.getByRole("searchbox").fill("unmatched voice");
}

async function expectEmptySearch(fixture: Fixture) {
  const { page } = fixture;
  const status = page.locator("#voices-empty");
  const search = page.getByRole("searchbox");
  expect(await status.getAttribute("role")).toBe("status");
  expect(await status.textContent()).toBe("No voice matches this search.");
  expect(await search.evaluate((node) => node === document.activeElement)).toBe(true);
  const original = await status.elementHandle();
  await search.fill("");
  expect(await status.textContent()).toBe("");
  expect(await page.locator("input[data-id]").count()).toBe(5);
  await search.fill("unmatched voice");
  expect(await status.textContent()).toBe("No voice matches this search.");
  expect(await status.evaluate((node, previous) => node === previous, original)).toBe(true);
  expect(await search.evaluate((node) => node === document.activeElement)).toBe(true);
}

describe("Empty voice search in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await emptySearch(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("announces no matches without replacing the status region or moving focus", async () => {
    await expectEmptySearch(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Empty voice search in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await emptySearch(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("announces no matches without replacing the status region or moving focus", async () => {
    await expectEmptySearch(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
