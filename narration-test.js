import assert from "node:assert/strict";
import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    baseURL: process.env.TEST_URL || "http://localhost:3000",
    viewport: { width: 1440, height: 980 },
  });
  await p.goto(process.env.TEST_URL || "http://localhost:3000");
  await p.getByText("Narrate text", { exact: true }).click();
  await p.getByText("Try a passage").click();
  const original = await p.locator("textarea").inputValue();
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "test-output/narrate.png" });
  for (const enabled of [true, false]) {
    if (!enabled) {
      await p.getByLabel("Audio settings").click();
      for (const label of [
        "Scene effects",
        "Adaptive narration",
        "Background score",
      ])
        await p.getByLabel(label).uncheck();
      await p.keyboard.press("Escape");
    }
    const sent = p.waitForResponse((r) => r.request().method() === "POST");
    await p.getByText("Create audio").click();
    const response = await sent;
    assert.equal(response.status(), 202);
    const { id } = await response.json();
    try {
      await p.locator("audio").waitFor({ state: "attached", timeout: 90000 });
      const story = (
        await (await p.request.get("/api/stories")).json()
      ).stories.find((s) => s.id === id);
      assert.equal(story.text, original);
      assert.equal(story.music, enabled);
      assert.equal(
        story.segments.some((s) => s.tone === "Urgent"),
        enabled,
      );
      assert.equal(
        story.segments.some((s) => s.effect === "rain"),
        enabled,
      );
      await p.locator("summary").click();
      await p.locator(".timeline button").nth(2).click();
      await p.waitForFunction(
        (t) => document.querySelector("audio").currentTime >= t,
        story.segments[2].start,
      );
      await p.locator('.timeline button[aria-current="true"]').filter({hasText:"Run!"}).waitFor({timeout:5000});
      if (enabled) await p.screenshot({ path: "test-output/timeline.png" });
      await p.keyboard.press("Escape");
      console.log("Narration test passed. Effects enabled:", enabled);
    } finally {
      await p.request.delete("/api/stories/" + id, {
        headers: { "x-aurora": "delete" },
      });
    }
  }
} finally {
  await b.close();
}
