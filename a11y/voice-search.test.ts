import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function openSearch(fixture: Fixture) {
  await fixture.ready();
  await fixture.page.locator("#voices-button").press("Enter");
  await fixture.page.locator("#voices-search").waitFor({ state: "visible" });
}

async function expectNamedSearch(fixture: Fixture) {
  const search = fixture.page.getByRole("searchbox", { name: "Find a voice", exact: true });
  expect(await search.count()).toBe(1);
  expect(await search.evaluate((node) => node === document.activeElement)).toBe(true);
}

describe("Open voice search in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await openSearch(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("uses the visible label and receives keyboard focus", async () => {
    await expectNamedSearch(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Open voice search in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await openSearch(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("uses the visible label and receives keyboard focus", async () => {
    await expectNamedSearch(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
