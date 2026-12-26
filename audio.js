import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, rm } from "node:fs/promises";
const run = promisify(execFile);
export async function render(file, text, voice, music = true) {
  const name = voice === "Alan" ? "en_GB-alan" : "en_US-lessac";
  const wav = file + ".wav",
    input = file + ".txt";
  try {
    await writeFile(input, text.replace(/\s+/g, " "));
    await run(
      ".venv/bin/python",
      [
        "-m",
        "piper",
        "-m",
        "models/" + name + "-medium.onnx",
        "-i",
        input,
        "-f",
        wav,
        "--length-scale",
        "1.08",
        "--sentence-silence",
        "0.23",
      ],
      { timeout: 150000 },
    );
    const duration =
      Number(
        (
          await run("ffprobe", [
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "csv=p=0",
            wav,
          ])
        ).stdout,
      ) + 3;
    const filter =
      "[0:a]loudnorm=I=-16:TP=-2:LRA=9,adelay=1100:all=1,apad=pad_dur=1.9" +
      (music
        ? "[v];[1:a]afade=t=in:d=1,afade=t=out:st=" +
          (duration - 2) +
          ":d=2[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95"
        : "");
    await run("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-i",
      wav,
      ...(music ? ["-stream_loop", "-1", "-i", "score.mp3"] : []),
      "-filter_complex",
      filter,
      "-ar",
      "44100",
      "-ac",
      "2",
      "-b:a",
      "128k",
      file + ".mp3",
    ]);
    return Math.round(duration);
  } finally {
    await Promise.all([wav, input].map((p) => rm(p, { force: true })));
  }
}
