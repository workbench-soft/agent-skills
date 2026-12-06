import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";
import { expectFocus, type Fixture } from "./voice-reconnect-focus.ts";
import { completePlayback, startPlayback, stopPlayback } from "./voice-playback-focus.ts";

describe("Start playback in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await startPlayback(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus on the appropriate control", async () => {
    await expectFocus(fixture, "#voices-button");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Stop playback in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await stopPlayback(fixture);
  });
  afterEach(async () => {
    await fixture?.close();
  });
  it("keeps keyboard focus on the appropriate control", async () => {
    await expectFocus(fixture, "#voices-button");
  });
  it("is accessible", async () => {
    await expect(fixture.page).toBeAccessible();
    expect(fixture.errors).toEqual([]);
  });
});

describe("Complete playback in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await completePlayback(fixture, "#stop");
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

describe("Complete playback while adjusting pitch in dark theme", () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await openVoicePage("dark");
    await completePlayback(fixture, "#pitch");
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
