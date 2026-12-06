import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";

type Fixture = Awaited<ReturnType<typeof openVoicePage>>;

async function changePitch(fixture: Fixture, key: "ArrowRight" | "ArrowLeft") {
  await fixture.ready();
  await fixture.page.locator("#pitch").press(key);
}

async function expectPitch(fixture: Fixture, value: string, text: string) {
  const slider = fixture.page.getByRole("slider", { name: "Pitch", exact: true });
  expect(await slider.count()).toBe(1);
  expect(await slider.inputValue()).toBe(value);
  expect(await slider.getAttribute("aria-valuetext")).toBe(text);
  expect(await fixture.page.locator("#pitch-value").textContent()).toBe(text);
  expect(await slider.evaluate((node) => node === document.activeElement)).toBe(true);
}

describe("Increase pitch in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await changePitch(fixture, "ArrowRight");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps the name and exposes the positive value", async () => {
    await expectPitch(fixture, "5", "+5 Hz");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Decrease pitch in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await changePitch(fixture, "ArrowLeft");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps the name and exposes the negative value", async () => {
    await expectPitch(fixture, "-5", "-5 Hz");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Increase pitch in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await changePitch(fixture, "ArrowRight");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps the name and exposes the positive value", async () => {
    await expectPitch(fixture, "5", "+5 Hz");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Decrease pitch in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await changePitch(fixture, "ArrowLeft");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps the name and exposes the negative value", async () => {
    await expectPitch(fixture, "-5", "-5 Hz");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
