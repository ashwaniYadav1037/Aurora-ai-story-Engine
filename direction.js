const sounds = {
  rain: /\b(rain(?:y|ing|fall)?|thunder(?:storm|ed)?|lightning|storm|drizzle)\b/i,
  sea: /\b(sea|waves?|beach|ocean|shore|coast|tide|surf)\b/i,
  forest: /\b(forest|woods|woodland|birds?|trees|grove|jungle)\b/i,
  space:
    /\b(radio|spaceship|starship|spacecraft|astronaut|orbit|airlock|transmission|static)\b/i,
  steps:
    /\b(footsteps?|stairs?|staircase|creaked|floorboards?|walked|corridor|hallway)\b/i,
  fire: /\b(fireplace|campfire|embers|bonfire|flames?|crackling|fire)\b/i,
};
function mood(line, genre) {
  if (
    /!|\b(ran|run|rushed|screamed|shouted|fled|explosion|raced|escape|danger|suddenly)\b/i.test(
      line,
    )
  )
    return "Urgent";
  if (
    /\b(love|loved|kissed|tears|cried|grief|gentle|gently|hugged|held|softly|heart)\b/i.test(
      line,
    )
  )
    return "Tender";
  if (/\b(smiled|laughed|joy|happy|sunrise|giggled|delight)\b/i.test(line))
    return "Bright";
  if (
    /\?|\b(silence|silent|fear|afraid|darkness|shadow|mysterious|secret|whispered|alone|terrified|footsteps)\b/i.test(
      line,
    )
  )
    return "Suspense";
  return { Horror: "Suspense", Romance: "Tender" }[genre] || "Steady";
}
export function direct(text, { genre, adaptive = true, effects = true } = {}) {
  const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
  return Array.from(sentences.segment(text), (s) => s.segment.trim())
    .filter(Boolean)
    .map((line) => ({
      line,
      tone: adaptive ? mood(line, genre) : "Steady",
      effect: effects
        ? Object.keys(sounds).find((k) => sounds[k].test(line))
        : undefined,
    }));
}
export function placeEffects(segments) {
  let last = -Infinity;
  for (const segment of segments) {
    if (!segment.effect) continue;
    if (segment.start - last < 8) delete segment.effect;
    else last = segment.start;
  }
}
