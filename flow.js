import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage();
  await p.goto("http://localhost:3000");
  await p.getByLabel("Narrator").selectOption("Alan");
  await p.getByLabel("Genre").selectOption("Mystery");
  await p
    .getByLabel("Story idea")
    .fill(
      "A violinist notices a hidden staircase behind a mirror at the opera house.",
    );
  const submitted = p.waitForResponse(r => r.request().method() === "POST" && r.url().endsWith("/api/stories"));
  await p.getByText("Generate story").click();
  await p.waitForSelector("audio", { state: "attached", timeout: 180000 });
  await p.waitForFunction(() => document.querySelector("audio").duration > 3);
  const url = await p.locator("audio").getAttribute("src");
  assert.equal(url, "/audio/" + (await (await submitted).json()).id);
  assert(url.startsWith("/audio/"));
  console.log(url, await p.locator("dialog h2").innerText());
  await p.reload();
  await p.getByText("My Library").click();
  await p.locator(".story").filter({ hasText: "Alan" }).first().waitFor();
  const response = await p.request.delete(
    "http://localhost:3000/api/stories/" + url.split("/").pop(),
    { headers: { "x-aurora": "delete" } },
  );
  assert.equal(response.status(), 204);
  console.log("Generation and cleanup passed");
} finally {
  await b.close();
}
