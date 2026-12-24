import type { Page } from "playwright";
import type { Services } from "./browser.ts";

export async function visitPicker(page: Page, api: Services) {
  await page.goto("/");
  await api.connected;
}

export async function voicesLoaded(page: Page) {
  await page.waitForFunction(
    () => document.querySelector("#voices-summary")?.textContent !== "Loading…",
  );
}

export async function openPicker(page: Page, api: Services) {
  await visitPicker(page, api);
  await voicesLoaded(page);
}

export async function filterEnglishMen(page: Page) {
  await page.getByRole("button", { name: "English", exact: true }).press("Space");
  await voicesLoaded(page);
  await page.locator("#lang").selectOption("en");
  await voicesLoaded(page);
  await page.getByRole("button", { name: "Men", exact: true }).click();
  await voicesLoaded(page);
}

export async function openFilteredChoices(page: Page) {
  await filterEnglishMen(page);
  await page.locator("#pitch").press("ArrowRight");
  await page.locator("#voices-button").click();
  await page.locator("#voices-panel").waitFor({ state: "visible" });
}

export async function selectOnlyAva(page: Page) {
  await openFilteredChoices(page);
  await page.locator("#voices-none").click();
  await page.locator("#voices-search").fill("Ava");
  await page.locator("#voices-all").click();
}

export async function playAva(page: Page, api: Services) {
  await selectOnlyAva(page);
  await page.keyboard.press("Escape");
  await page.locator("#play").click();
  await page.locator("#stop:enabled").waitFor();
  api.send({ type: "line", text: "   1  en-US-AvaNeural" });
  await page.locator("#now").filter({ hasText: "1. Ava" }).waitFor();
}

export async function startPlayback(page: Page) {
  await page.locator("#play:enabled").press("Enter");
  await page.locator("#stop:enabled").waitFor();
}
