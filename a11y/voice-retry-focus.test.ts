import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function retry(fixture: Fixture, recover: boolean) {
  const { page, api } = fixture;
  api.errors.add("/api/voices");
  api.releaseList();
  await fixture.ready();
  const button = page.locator("#retry-list");
  await button.waitFor({ state: "visible" });
  if (recover) api.errors.delete("/api/voices");
  await button.press("Enter");
  await fixture.ready();
  expect(await button.isVisible()).toBe(!recover);
  expect(await page.locator("#play").isEnabled()).toBe(recover);
}

async function expectPickerFocus(fixture: Fixture) {
  const picker = fixture.page.locator("#voices-button");
  expect(await picker.evaluate((node) => node === document.activeElement)).toBe(true);
}

describe("Recover voice loading in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light", true);
    await retry(fixture, true);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("returns keyboard focus to the voice picker", async () => {
    await expectPickerFocus(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Recover voice loading in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark", true);
    await retry(fixture, true);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("returns keyboard focus to the voice picker", async () => {
    await expectPickerFocus(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Retry still fails in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light", true);
    await retry(fixture, false);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus at the voice picker", async () => {
    await expectPickerFocus(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Retry still fails in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark", true);
    await retry(fixture, false);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus at the voice picker", async () => {
    await expectPickerFocus(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
