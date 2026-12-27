import { test, expect } from "@playwright/test";
test("explore the page without horizontal overflow", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  );
  await page.getByRole("button", { name: "Watch Trailer" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Explore Universe" }).click();
  const characters = page.locator("#Characters");
  await expect(characters).toBeInViewport();
  for (const name of ["Sora Rei", "Aki Hoshino", "Ren Kuroda"]) {
    await page.getByRole("button", { name: "Previous character" }).click();
    await expect(characters.getByRole("heading", { name })).toBeVisible();
  }
  await page.getByRole("navigation").getByText("Worlds").click();
  for (const name of ["Crimson Kingdom", "Celestial Realm", "Neon Tokyo"]) {
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await expect(page.getByRole("heading", { name })).toBeInViewport();
  }
  await page.getByRole("navigation").getByText("Explore").click();
  await page.getByText("Explore Again").click();
  await expect(page.locator("h1")).toBeInViewport();
});
