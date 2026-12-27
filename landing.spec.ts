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
  await expect(characters.locator("img")).toHaveJSProperty("complete", true);
  await expect(
    page.getByRole("navigation").locator("[aria-current]"),
  ).toHaveText("Characters");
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

test("landscape trailer controls and keyboard focus", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "390");
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Watch Trailer" });
  await open.click();
  const close = page.getByRole("button", { name: "Close trailer" });
  await expect(
    page.getByRole("button", { name: "Mute", exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(open).toBeFocused();
});

test("pausing during the final shot resumes instead of restarting", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440");
  await page.goto("/");
  await page.getByRole("button", { name: "Watch Trailer" }).click();
  const dialog = page.getByRole("dialog");
  const audio = dialog.locator("audio");
  await expect
    .poll(() => audio.evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0);
  await audio.evaluate((el) => ((el as HTMLAudioElement).currentTime = 21.2));
  await expect(
    dialog.getByRole("heading", { name: "ANIMEVERSE", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pause trailer" }).click();
  await page.getByRole("button", { name: "Play trailer" }).click();
  await expect
    .poll(() => audio.evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThan(21.2);
  await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
});
