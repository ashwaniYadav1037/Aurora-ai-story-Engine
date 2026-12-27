import test from "node:test";
import assert from "node:assert/strict";
import { direct, placeEffects } from "./direction.js";
test("pace cues, fades and separation", () => {
  const cues = direct(
    "Rain fell. Run! He reached the stairs. She smiled by the fire.",
  );
  assert.deepEqual(
    cues.map((c) => c.tone),
    ["Steady", "Urgent", "Steady", "Bright"],
  );
  cues.forEach((c, i) => (c.start = i * 3));
  placeEffects(cues);
  assert.deepEqual(
    cues.map((c) => c.effect),
    ["rain", undefined, undefined, "fire"],
  );
});
test("neutral narration and no ambient effects", () => {
  const [cue] = direct("Run to the forest!", {
    adaptive: false,
    effects: false,
  });
  assert.equal(cue.tone, "Steady");
  assert.equal(cue.effect, undefined);
});
test("all effect families map to distinct assets", () => {
  assert.deepEqual(
    direct("Rain. Ocean. Forest. Radio. Footsteps. Fireplace.").map(
      (c) => c.effect,
    ),
    ["rain", "sea", "forest", "space", "steps", "fire"],
  );
});
