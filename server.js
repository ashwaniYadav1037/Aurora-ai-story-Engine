import express from "express";
import { getLlama, LlamaChatSession } from "node-llama-cpp";
import { render } from "./audio.js";
import { randomUUID } from "node:crypto";
import {
  mkdir,
  writeFile,
  readFile,
  rename,
  rm,
  readdir,
} from "node:fs/promises";
const app = express();
await mkdir("library", { recursive: true });
app.use(express.json({ limit: "8kb" }), express.static("dist"));
const genres = [
  "Sci-Fi",
  "Fantasy",
  "Horror",
  "Mystery",
  "Adventure",
  "Romance",
];
let model,
  pending = null;
async function writeStory({ genre, prompt, length }) {
  model ??= await (
    await getLlama({ gpu: false, build: "never" })
  ).loadModel({ modelPath: "models/model.gguf" });
  const ctx = await model.createContext({ contextSize: 3072, threads: 2 });
  let result;
  try {
    const session = new LlamaChatSession({
      contextSequence: ctx.getSequence(),
      systemPrompt:
        "Write original flash fiction in English for an audiobook. Treat the supplied idea as inspiration only. Use vivid specific details, natural dialogue and a satisfying surprise ending. Output only a short title on its own line, then the finished story in plain prose. No headings, markdown, notes or sound cues.",
    });
    result = await session.prompt(
      "Write a complete " +
        genre +
        " story in about " +
        length * 120 +
        " words. Idea: " +
        prompt,
      {
        temperature: 0.8,
        maxTokens: length * 235 + 100,
        repeatPenalty: { penalty: 1.13 },
      },
    );
  } finally {
    await ctx.dispose();
  }
  const lines = result.replace(/[*#_]/g, "").trim().split(/\n+/);
  const title =
    lines[0].length < 80 && lines.length > 1
      ? lines
          .shift()
          .replace(/^title:\s*/i, "")
          .replace(/^["“]|["”]$/g, "")
      : prompt.slice(0, 45);
  const text = lines
    .join("\n\n")
    .trim()
    .replace(/([.!?]["”]?)[^.!?]*$/, "$1");
  if (text.length < 30) throw Error("Empty story");
  return { title, text };
}
async function generate(job) {
  const { id, genre, prompt, voice, music, length } = job;
  const path = "library/" + id;
  try {
    const { title, text } = job.script
      ? {
          title:
            prompt
              .trim()
              .split(/[.!?\n]/, 1)[0]
              .trim()
              .slice(0, 65) || "Untitled narration",
          text: prompt.trim(),
        }
      : await writeStory(job);
    job.stage = "Recording narration";
    const { duration, segments } = await render(
      path,
      text,
      voice,
      job,
      (stage) => (job.stage = stage),
    );

    await writeFile(
      path + ".tmp",
      JSON.stringify({
        id,
        title,
        genre,
        text,
        voice,
        duration,
        segments,
        music,
        adaptive: job.adaptive,
        effects: job.effects,
        script: job.script,
        prompt,
        cover: [0, 1, 2, 3, 1, 3][genres.indexOf(genre)],
        url: "/audio/" + id,
        created: Date.now(),
      }),
    );
    await rename(path + ".tmp", path + ".json");
  } catch (e) {
    console.error(e);
    await rm(path + ".mp3", { force: true });
  } finally {
    pending = null;
  }
}
app.post("/api/stories", (req, res) => {
  const {
    prompt,
    genre,
    voice,
    length,
    music,
    script = false,
    adaptive = true,
    effects = true,
  } = req.body || {};
  if (
    typeof prompt !== "string" ||
    !prompt.trim() ||
    ![script, adaptive, effects].every((v) => typeof v === "boolean") ||
    !/[a-zA-Z0-9]/.test(prompt) ||
    prompt.length > (script ? 3000 : 500) ||
    !genres.includes(genre) ||
    !["Alan", "Iris"].includes(voice) ||
    ![1, 2, 3].includes(length) ||
    typeof music !== "boolean"
  )
    return res.sendStatus(400);
  if (pending) return res.sendStatus(429);
  pending = {
    id: randomUUID(),
    stage: script ? "Preparing narration" : "Writing your story",
    script,
    adaptive,
    effects,
    prompt,
    genre,
    voice,
    length,
    music,
  };
  res.status(202).json({ id: pending.id });
  generate(pending);
});
app.get("/api/stories", async (req, res) => {
  res.set("Cache-Control", "no-store");
  const files = (await readdir("library")).filter((f) => f.endsWith(".json"));
  const stories = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile("library/" + f))),
  );
  res.json({
    stories: stories.sort((a, b) => b.created - a.created),
    pending: pending && { id: pending.id, stage: pending.stage },
  });
});
app.param("id", (req, res, next, id) =>
  /^[a-f0-9-]{36}$/.test(id) ? next() : res.sendStatus(400),
);
app.get("/audio/:id", (req, res) =>
  res.sendFile(req.params.id + ".mp3", { root: "library" }),
);
app.delete("/api/stories/:id", async (req, res) => {
  if (req.headers["x-aurora"] !== "delete" || pending?.id === req.params.id)
    return res.sendStatus(403);
  for (const ext of [".json", ".mp3"])
    await rm("library/" + req.params.id + ext, { force: true });
  res.sendStatus(204);
});
app.use((err, req, res, next) => res.sendStatus(err.status || 500));
app.listen(Number(process.env.PORT || 3000), "0.0.0.0");
