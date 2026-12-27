import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, rm } from "node:fs/promises";
import { direct, placeEffects } from "./direction.js";
const run = promisify(execFile);

export async function render(
  file,
  text,
  voice,
  options = {},
  progress = () => {},
) {
  const name = voice === "Alan" ? "en_GB-alan" : "en_US-lessac";
  const input = file + ".plan",
    wav = file + ".wav";
  try {
    await writeFile(input, JSON.stringify(direct(text, options)));
    const { stdout } = await run(
      ".venv/bin/python",
      ["narrate.py", "models/" + name + "-medium.onnx", wav, input],
      { timeout: 300000 },
    );
    const result = JSON.parse(stdout);
    const segments = result.segments.filter((s) => Number.isFinite(s.start));
    if (!segments.length) throw Error("No speakable text");
    placeEffects(segments);
    progress("Mixing your soundtrack");
    const inputs = ["-i", wav],
      tracks = [
        "[0:a]loudnorm=I=-16:TP=-2:LRA=9,aresample=44100,adelay=1100:all=1,apad=pad_dur=1.9[v]",
      ];
    const labels = ["[v]"];
    if (options.music !== false) {
      inputs.push("-stream_loop", "-1", "-i", "score.mp3");
      tracks.push(
        "[1:a]afade=t=in:d=1,afade=t=out:st=" +
          (result.duration - 2) +
          ":d=2[m]",
      );
      labels.push("[m]");
    }
    for (const { start, effect } of segments) {
      if (!effect) continue;
      const i = labels.length,
        label = "[s" + i + "]";
      inputs.push("-i", "effects/" + effect + ".mp3");
      const delay = Math.round((start - 0.45) * 1000);
      const fade = Math.max(0, Math.min(7, result.duration - delay / 1000 - 1));
      tracks.push(
        "[" +
          i +
          ":a]afade=t=out:st=" +
          fade +
          ":d=1,adelay=" +
          delay +
          ":all=1" +
          label,
      );
      labels.push(label);
    }
    tracks.push(
      labels.join("") +
        "amix=inputs=" +
        labels.length +
        ":duration=first:normalize=0,alimiter=limit=0.95",
    );
    await run(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        ...inputs,
        "-filter_complex",
        tracks.join(";"),
        "-ar",
        "44100",
        "-ac",
        "2",
        "-b:a",
        "128k",
        file + ".mp3",
      ],
      { timeout: 120000 },
    );
    return { duration: Math.round(result.duration), segments };
  } finally {
    await Promise.all([wav, input].map((p) => rm(p, { force: true })));
  }
}
