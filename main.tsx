import "@fontsource/instrument-serif/400-italic.css";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  Compass,
  Library,
  Settings,
  ChevronDown,
  Clock3,
  Sparkles,
  Mic,
  Drama,
  Dices,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  X,
  Download,
  Trash2,
  RotateCcw,
  RotateCw,
  LoaderCircle,
  Bookmark,
  Search,
  Headphones,
  Music2,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
type Story = {
  title: string;
  id: string;
  url: string;
  duration: number;
  voice: string;
  genre: string;
  text: string;
  cover: number;
  prompt?: string;
  segments?: { line: string; start: number; tone: string; effect?: string }[];
};
const genres = [
  "Sci-Fi",
  "Fantasy",
  "Horror",
  "Mystery",
  "Adventure",
  "Romance",
];
const ideas = [
  "A lost astronaut receives a voice message from Earth, two hundred years after the last transmission.",
  "A mapmaker discovers a city that only appears when it rains.",
  "Each night a lighthouse keeper sees a different future in the fog.",
  "A courier has one hour to deliver a letter to their childhood self.",
  "Two strangers share the same dream on opposite sides of the world.",
];
const time = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
function Player({ s }: { s: Story }) {
  const ref = useRef<HTMLAudioElement>(null),
    bars = useRef<HTMLCanvasElement>(null);
  const [playing, play] = useState(false),
    [pos, seek] = useState(0),
    [len, duration] = useState(s.duration),
    [error, fail] = useState(false);
  useEffect(() => {
    const a = ref.current!,
      ctx = new AudioContext(),
      an = ctx.createAnalyser();
    ctx.createMediaElementSource(a).connect(an);
    an.connect(ctx.destination);
    an.fftSize = 1024;
    const data = new Uint8Array(an.frequencyBinCount),
      c = bars.current!.getContext("2d")!;
    let frame = 0;
    const g = c.createLinearGradient(0, 0, 800, 0);
    ["#ff9865", "#ff6ac4", "#9966ff", "#4defff"].forEach((col, i) =>
      g.addColorStop(i / 3, col),
    );
    function paint() {
      an.getByteFrequencyData(data);
      c.clearRect(0, 0, 800, 100);
      c.fillStyle = g;
      for (let i = 0; i < 100; i++) {
        const v = 5 + data[Math.floor(2 ** (i / 14))] * 0.36;
        c.fillRect(i * 8, 50 - v / 2, 5, v);
      }
      frame = requestAnimationFrame(paint);
    }
    paint();
    a.onplay = () => {
      ctx.resume();
      play(true);
    };
    a.play().catch(() => play(false));
    return () => {
      a.pause();
      ctx.close();
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <>
      <img className="cover" src={"/" + s.cover + ".webp"} alt="" />
      <h2>{s.title}</h2>
      <small>
        {s.genre} · Narrated by {s.voice}
      </small>
      <audio
        src={s.url}
        ref={ref}
        onPause={() => play(false)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => duration(e.currentTarget.duration)}
        onError={() => fail(true)}
      />
      {error && (
        <p role="alert">Audio unavailable. Reopen this story to retry.</p>
      )}
      {s.segments?.length ? (
        <div className="delivery">
          {(() => {
            const cue = s.segments!.filter((x) => x.start <= pos).pop();
            return cue
              ? cue.tone + (cue.effect ? " · " + cue.effect : "")
              : "Opening";
          })()}
        </div>
      ) : null}
      <canvas ref={bars} width="800" height="100" />
      <div className="row">
        <small>{time(pos)}</small>
        <input
          aria-label="Seek"
          type="range"
          min={0}
          max={len}
          value={pos}
          step=".1"
          onChange={(e) => (ref.current!.currentTime = +e.target.value)}
        />
        <small>{time(len)}</small>
      </div>
      <div className="controls">
        <button
          aria-label="Back 10 seconds"
          onClick={() => (ref.current!.currentTime -= 10)}
        >
          <RotateCcw />
        </button>
        <button
          className="primary circle"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() =>
            playing
              ? ref.current!.pause()
              : ref.current!.play().catch(() => fail(true))
          }
        >
          {playing ? <Pause /> : <Play fill="white" />}
        </button>
        <button
          aria-label="Forward 10 seconds"
          onClick={() => (ref.current!.currentTime += 10)}
        >
          <RotateCw />
        </button>
      </div>
      <div className="row">
        <Volume2 size={17} />
        <input
          aria-label="Volume"
          type="range"
          min={0}
          max={1}
          step=".01"
          defaultValue="1"
          onChange={(e) => (ref.current!.volume = +e.target.value)}
        />
        <a download={s.title + ".mp3"} href={s.url}>
          <Download size={17} /> MP3
        </a>
      </div>
      <details>
        <summary>Read transcript</summary>
        {s.segments?.length ? (
          <div className="timeline">
            {s.segments.map((part, i, all) => (
              <button
                key={i}
                aria-current={
                  pos >= part.start && pos < (all[i + 1]?.start ?? Infinity)
                }
                onClick={() => {
                  const a = ref.current!;
                  a.currentTime = part.start;
                  a.play().catch(() => fail(true));
                }}
              >
                <span>
                  {time(part.start)} · {part.tone}
                  {part.effect ? " · " + part.effect : ""}
                </span>
                {part.line}
              </button>
            ))}
          </div>
        ) : (
          <p>{s.text}</p>
        )}
      </details>
    </>
  );
}
function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current!.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="close" aria-label="Close" onClick={close}>
          <X size={19} />
        </button>
        {children}
      </section>
    </dialog>
  );
}
function App() {
  const [page, go] = useState("Studio"),
    [idea, setIdea] = useState(""),
    [script, setScript] = useState(false),
    [copy, setCopy] = useState(""),
    [adaptive, A] = useState(localStorage.adaptive !== "off"),
    [effects, D] = useState(localStorage.effects !== "off"),
    [genre, G] = useState("Sci-Fi"),
    [voice, V] = useState("Iris"),
    [length, L] = useState("1 min");
  const prompt = script ? copy : idea,
    type = script ? setCopy : setIdea,
    limit = script ? 3000 : 500;
  const [music, M] = useState(localStorage.music !== "off"),
    [samples, S] = useState<Story[]>([]),
    [mine, U] = useState<Story[]>([]),
    [chosen, C] = useState<Story>(),
    [modal, open] = useState(""),
    [query, Q] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(""),
    [saved, F] = useState<string[]>(JSON.parse(localStorage.faves || "[]"));
  const job = useRef(""),
    box = useRef<HTMLTextAreaElement>(null);
  function nav(p: string) {
    go(p);
    Q("");
    open("");
    window.scrollTo(0, 0);
  }
  async function refresh() {
    const r = await fetch("/api/stories");
    if (!r.ok) throw Error();
    const { stories, pending } = await r.json();
    U(stories);
    if (pending) {
      job.current = pending.id;
      B(pending.stage);
    } else if (job.current) {
      const item = stories.find((s: Story) => s.id === job.current);
      job.current = "";
      B("");
      if (item) {
        C(item);
        open("player");
      } else E("Generation stopped. Please try a different prompt.");
    }
  }
  useEffect(() => {
    fetch("/stories.json")
      .then((r) => r.json())
      .then(S)
      .catch(() => E("Unable to load featured stories."));
    refresh().catch(() => E("Studio unavailable. Reload to reconnect."));
    const t = setInterval(() => {
      if (job.current) refresh().catch(() => B("Reconnecting to the studio"));
    }, 1800);
    return () => clearInterval(t);
  }, []);
  async function create() {
    E("");
    if (!/[a-zA-Z0-9]/.test(prompt)) {
      box.current?.focus();
      E(
        script
          ? "Paste an English passage to narrate."
          : "Enter an English story idea or try Surprise me.",
      );
      return;
    }
    B("Starting your story");
    try {
      const response = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          genre,
          voice,
          length: parseInt(length),
          music,
          script,
          effects,
          adaptive,
        }),
      });
      if (!response.ok) throw Error();
      job.current = (await response.json()).id;
      B(script ? "Preparing narration" : "Writing your story");
    } catch {
      B("");
      E(
        "Could not start generation. Check your connection or try again shortly.",
      );
    }
  }
  const studio = page === "Studio",
    library = page === "My Library";
  const list = (
    studio
      ? samples.slice(0, 4)
      : library
        ? [...mine, ...samples.filter((s) => saved.includes(s.id))]
        : samples
  ).filter((s) =>
    (s.title + " " + s.genre + " " + s.voice)
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  function selector(
    Icon: typeof Mic,
    label: string,
    value: string,
    choices: string[],
    set: (v: string) => void,
  ) {
    return (
      <label>
        <Icon size={18} />
        {value}
        <ChevronDown size={15} />
        <select
          aria-label={label}
          value={value}
          onChange={(e) => set(e.target.value)}
        >
          {choices.map((v) => (
            <option key={v} value={v}>
              {v}
              {v === "Iris"
                ? " · US English"
                : v === "Alan"
                  ? " · UK English"
                  : ""}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <header>
        <div className="bar">
          <button className="brand" onClick={() => nav("Studio")}>
            <span className="logo">
              {[11, 23, 32, 18, 28, 20, 10].map((h, i) => (
                <i key={i} style={{ height: h }} />
              ))}
            </span>
            Aurora
          </button>
          <nav>
            {["Studio", "Explore", "My Library"].map((p, i) => {
              const Icon = [AudioLines, Compass, Library][i];
              return (
                <button
                  key={p}
                  className={p === page ? "active" : ""}
                  onClick={() => nav(p)}
                >
                  <Icon size={18} />
                  {p}
                </button>
              );
            })}
          </nav>
          <div className="account">
            <button aria-label="Settings" onClick={() => open("settings")}>
              <Settings size={21} />
            </button>
            <button
              className="avatar"
              aria-label="My studio"
              onClick={() => open("profile")}
            >
              A
            </button>
          </div>
        </div>
      </header>
      {studio && (
        <main>
          <h1>
            Turn ideas into <span>audio stories</span>
          </h1>
          <p className="subtitle">
            Create cinematic stories with AI narration and immersive sound.
          </p>
          <div className="composer">
            <div className="modes">
              <button
                aria-pressed={!script}
                onClick={() => {
                  setScript(false);
                  E("");
                }}
              >
                <Sparkles size={15} />
                Story idea
              </button>
              <button
                aria-pressed={script}
                onClick={() => {
                  setScript(true);
                  E("");
                }}
              >
                <Mic size={15} />
                Narrate text
              </button>
              <button
                aria-label="Audio settings"
                onClick={() => open("settings")}
              >
                <Settings size={15} />
                Sound
              </button>
            </div>
            <textarea
              ref={box}
              aria-label={script ? "Narration text" : "Story idea"}
              placeholder={
                script
                  ? "Paste your own English story. Aurora will read it as written."
                  : "Describe your story idea, a character, or a world..."
              }
              maxLength={limit}
              value={prompt}
              onChange={(e) => {
                type(e.target.value);
                E("");
              }}
            />
            <div className="utility">
              <button
                onClick={() => {
                  type(
                    script
                      ? "Rain slid down the window. In the silence, I heard my name. Run! I shouted. On the stairs, a pair of muddy footprints appeared, one by one."
                      : ideas[(ideas.indexOf(prompt) + 1) % ideas.length],
                  );
                  E("");
                }}
              >
                <Dices size={17} />
                {script ? "Try a passage" : "Surprise me"}
              </button>
              <small>
                {prompt.length} / {limit}
              </small>
            </div>
            <div className="options">
              {selector(Drama, "Genre", genre, genres, G)}
              {selector(Mic, "Narrator", voice, ["Iris", "Alan"], V)}
              {!script &&
                selector(
                  Clock3,
                  "Target duration",
                  length,
                  ["1 min", "2 min", "3 min"],
                  L,
                )}
              <button disabled={!!busy} className="primary" onClick={create}>
                {busy ? (
                  <LoaderCircle className="spin" />
                ) : (
                  <Sparkles size={19} />
                )}
                {busy
                  ? "Generating…"
                  : script
                    ? "Create audio"
                    : "Generate story"}
              </button>
            </div>
          </div>
        </main>
      )}
      {busy && (
        <div className="status" role="status">
          <LoaderCircle className="spin" size={18} />
          {busy}…
        </div>
      )}
      {error && (
        <div className="status" role="alert">
          {error}
          <button onClick={() => E("")}>
            <X size={15} />
          </button>
        </div>
      )}
      <article>
        <div className="heading">
          <h2>{studio ? "Featured stories" : page}</h2>
          {studio ? (
            <button onClick={() => nav("Explore")}>
              View all <ArrowRight size={16} />
            </button>
          ) : (
            <div className="search">
              <Search size={16} />
              <input
                placeholder="Search stories"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
          )}
        </div>
        <div className="grid">
          {list.map((s) => (
            <div className="card" key={s.id}>
              <button
                className="story"
                onClick={() => {
                  C(s);
                  open("player");
                }}
              >
                <div className="art">
                  <img src={"/" + s.cover + ".webp"} alt="" />
                  <span className="duration">
                    <Headphones size={13} />
                    {time(s.duration)}
                  </span>
                  <span className="play">
                    <Play fill="white" size={17} />
                  </span>
                </div>
                <strong>{s.title}</strong>
                <small>
                  {s.genre} <b>·</b> {s.voice}
                </small>
              </button>
              {s.prompt ? (
                <button
                  className="save"
                  aria-label="Delete story"
                  onClick={() => {
                    C(s);
                    open("delete");
                  }}
                >
                  <Trash2 size={17} />
                </button>
              ) : (
                <button
                  className="save"
                  aria-label={
                    saved.includes(s.id) ? "Remove bookmark" : "Bookmark"
                  }
                  onClick={() => {
                    const next = saved.includes(s.id)
                      ? saved.filter((v) => v !== s.id)
                      : [...saved, s.id];
                    F(next);
                    localStorage.faves = JSON.stringify(next);
                  }}
                >
                  <Bookmark
                    size={18}
                    fill={saved.includes(s.id) ? "#bc9aff" : "none"}
                  />
                </button>
              )}
            </div>
          ))}
        </div>
        {!list.length && !studio && (
          <section>
            <Library />
            <p>
              {query
                ? "No matching stories."
                : "Your generated stories and bookmarks will appear here."}
            </p>
            <button className="primary" onClick={() => nav("Studio")}>
              Go to Studio
            </button>
          </section>
        )}
      </article>
      {modal && (
        <Modal close={() => open("")}>
          {modal === "player" && chosen && <Player s={chosen} />}
          {modal === "settings" && (
            <>
              <h2>Studio settings</h2>
              <p>Changes apply to new recordings.</p>
              <div className="row">
                <AudioLines />
                Adaptive narration
                <input
                  aria-label="Adaptive narration"
                  type="checkbox"
                  checked={adaptive}
                  onChange={() => {
                    localStorage.adaptive = adaptive ? "off" : "on";
                    A(!adaptive);
                  }}
                />
              </div>
              <p className="hint">
                Adjust pace, volume and pauses using dialogue, punctuation and
                mood words.
              </p>
              <div className="row">
                <Headphones />
                Scene effects
                <input
                  aria-label="Scene effects"
                  type="checkbox"
                  checked={effects}
                  onChange={() => {
                    localStorage.effects = effects ? "off" : "on";
                    D(!effects);
                  }}
                />
              </div>
              <p className="hint">
                Match rain, surf, footsteps, forest, fire and spacecraft sounds
                to the text.
              </p>
              <div className="row">
                <Music2 />
                Background score
                <input
                  type="checkbox"
                  aria-label="Background score"
                  checked={music}
                  onChange={() => {
                    localStorage.music = music ? "off" : "on";
                    M(!music);
                  }}
                />
              </div>
              <p>
                Duration is a target. Actual length depends on the story and
                narrator.
              </p>
            </>
          )}
          {modal === "profile" && (
            <>
              <h2>My studio</h2>
              <p>
                {mine.length} generated · {saved.length} bookmarked
              </p>
              <p>
                Stories are saved in this workspace. Bookmarks and preferences
                stay in this browser.
              </p>
              <button className="primary" onClick={() => nav("My Library")}>
                My Library
              </button>
            </>
          )}
          {modal === "delete" && chosen && (
            <>
              <h2>Delete {chosen.title}?</h2>
              <p>
                This permanently removes the story and audio from your
                workspace.
              </p>
              <button
                className="primary"
                onClick={async () => {
                  open("");
                  try {
                    if (
                      !(
                        await fetch("/api/stories/" + chosen.id, {
                          method: "DELETE",
                          headers: { "x-aurora": "delete" },
                        })
                      ).ok
                    )
                      throw Error();
                    await refresh();
                  } catch {
                    E("Unable to delete story. Reload and try again.");
                  }
                }}
              >
                Delete story
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
