import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";
import { expectFocus, refreshWhileFocused, type Fixture } from "./voice-refresh-focus.ts";

describe("Refresh with retained voice in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await refreshWhileFocused(fixture, 'input[data-id="en-US-AvaNeural"]');
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps focus at the expected control", async () => {
    await expectFocus(fixture, 'input[data-id="en-US-AvaNeural"]');
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Refresh with retained group in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await refreshWhileFocused(fixture, 'fieldset:first-child legend input');
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps focus at the expected control", async () => {
    await expectFocus(fixture, 'fieldset:first-child legend input');
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Refresh with removed voice in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await refreshWhileFocused(fixture, 'input[data-id="ru-RU-SvetlanaNeural"]');
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps focus at the expected control", async () => {
    await expectFocus(fixture, '#voices-search');
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Refresh with search outside results in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await refreshWhileFocused(fixture, '#voices-search');
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps focus at the expected control", async () => {
    await expectFocus(fixture, '#voices-search');
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
