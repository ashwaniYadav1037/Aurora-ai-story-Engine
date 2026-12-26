# How Aurora turns an idea into an MP3

The [studio screenshot](studio.png) shows a prompt about a violinist finding a staircase behind a mirror. The [player screenshot](player.png) shows the result of that run, *The Orchestra’s Secret*. Another run can produce a different story.

```mermaid
flowchart TD
    A[React studio] -->|Prompt and settings| B[Express API]
    B -->|Genre and target word count| C[Qwen writes title and story]
    C --> D[Piper narrates the story]
    D -->|WAV| E[FFmpeg mixes and encodes]
    S[Optional instrumental score] --> E
    E --> F[Server library]
    F -->|MP3 and transcript| G[Browser player]
    G --> H[Playback, visualization and download]
```

1. **Submit.** [The studio](../main.tsx) sends up to 500 characters, genre, narrator, target minutes and music preference to `POST /api/stories`. [Express](../server.js) validates them and returns a job ID. A second request while busy gets HTTP 429.
2. **Write.** Qwen 2.5 runs on the server CPU. The requested length sets a target of 120 words per minute. Narration speed and the generated text determine the actual duration.
3. **Record.** [The audio renderer](../audio.js) passes the prose to Piper using Iris or Alan. FFmpeg normalizes loudness, optionally mixes the shared score with fades and writes a stereo MP3. Temporary text and WAV files are removed.
4. **Save.** The server pairs the MP3 with a JSON record containing the prompt, title, transcript, genre, narrator, duration and a genre-based cover reference. These files live in `library/` and stay out of Git.
5. **Listen.** During generation the studio checks `GET /api/stories` every 1.8 seconds. Once the story appears, the player loads `/audio/:id`. Web Audio drives the spectrum from the recording.

The library is shared by everyone with server access. Bookmarks and score preferences stay in the browser. Closing the tab lets the server finish a job, but restarting the server interrupts it.
