import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function selectLastGroup(fixture: Fixture) {
  await fixture.ready();
  await fixture.page.getByRole("button", { name: "Men", exact: true }).press("Space");
  await fixture.ready();
  await fixture.page.getByRole("button", { name: "Children", exact: true }).press("Space");
  await fixture.ready();
  await fixture.page.getByRole("button", { name: "Women", exact: true }).focus();
}

async function expectLastGroup(fixture: Fixture) {
  const { page, api } = fixture;
  const women = page.getByRole("button", { name: "Women", exact: true });
  expect(await women.getAttribute("aria-pressed")).toBe("true");
  expect(await women.getAttribute("aria-disabled")).toBe("true");
  const calls = api.calls.length;
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  expect(api.calls.length).toBe(calls);
  expect(await women.evaluate((node) => node === document.activeElement)).toBe(true);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await fixture.ready();
  expect(await women.getAttribute("aria-disabled")).not.toBe("true");
  expect(api.calls.at(-1)?.body.groups).toEqual(["female", "male"]);
}

describe("Last selected voice group in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await selectLastGroup(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("announces the disabled action and restores it with another group", async () => {
    await expectLastGroup(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Last selected voice group in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await selectLastGroup(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("announces the disabled action and restores it with another group", async () => {
    await expectLastGroup(fixture);
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
