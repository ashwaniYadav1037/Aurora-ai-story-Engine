import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e));
  await page.goto("http://localhost:3000");
  await page.waitForSelector(".story", { timeout: 6000 });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390, 360, 820]) {
    await page.setViewportSize({ width, height: 940 });
    await page.screenshot({ path: "test-output/" + width + ".png" });
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
  await page.locator(".story").first().click();
  await page.waitForFunction(
    () => document.querySelector("audio")?.currentTime > 0,
    null,
    { timeout: 6000 },
  );
  await page.getByLabel("Pause").click();
  await page.getByLabel("Forward 10 seconds").click();
  assert(await page.locator("audio").evaluate((a) => a.currentTime >= 10));
  const dl = page.waitForEvent("download");
  await page.getByText("MP3").click();
  assert.equal(await (await dl).failure(), null);
  await page.keyboard.press("Escape");
  await page.locator(".save").first().click();
  await page.reload();
  await page.getByText("My Library").click();
  await page.getByText("The Last Transmission").waitFor();
  await page.getByText("Studio", { exact: true }).click();
  await page.getByText("Surprise me").click();
  assert(await page.locator("textarea").inputValue());
  console.log("Passed");
} finally {
  await browser.close();
}
