import { describe, expect, it } from "vitest";
import { openVoicePage } from "./browser.ts";
import { exerciseControls } from "./controls.ts";
import { exerciseReconnect } from "./reconnect.ts";
import { exerciseFailures } from "./failures.ts";

describe("Voice picker in light theme", () => {
  it("is accessible", async () => {
    const fixture = await openVoicePage("light");
    try {
      await fixture.ready();
      expect(await fixture.page.locator("#voices-summary").textContent()).toBe("All 5 voices");
      await expect(fixture.page).toBeAccessible();
      await exerciseControls(fixture);
      await exerciseReconnect(fixture);
    } finally {
      await fixture.close();
    }
    await exerciseFailures("light");
  });
});

describe("Voice picker in dark theme", () => {
  it("is accessible", async () => {
    const fixture = await openVoicePage("dark");
    try {
      await fixture.ready();
      expect(await fixture.page.locator("#voices-summary").textContent()).toBe("All 5 voices");
      await expect(fixture.page).toBeAccessible();
      await exerciseControls(fixture);
      await exerciseReconnect(fixture);
    } finally {
      await fixture.close();
    }
    await exerciseFailures("dark");
  });
});
