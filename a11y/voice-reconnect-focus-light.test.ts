import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";
import { expectFocus, reconnectWithFocus, type Fixture } from "./voice-reconnect-focus.ts";

describe("Reconnect while idle in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await reconnectWithFocus(fixture, false, "#recheck");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus on the appropriate control", async () => {
    await expectFocus(fixture, "#play");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Reconnect while playing in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await reconnectWithFocus(fixture, true, "#recheck");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus on the appropriate control", async () => {
    await expectFocus(fixture, "#stop");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Reconnect while adjusting pitch in light theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("light");
    await reconnectWithFocus(fixture, false, "#pitch");
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus on the appropriate control", async () => {
    await expectFocus(fixture, "#pitch");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});
