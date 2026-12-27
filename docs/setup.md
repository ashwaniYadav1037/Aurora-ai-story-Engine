# Aurora audio story studio

Run a private English-language audio story generator on a Linux computer. Enter up to 500 characters, select genre, narrator and approximate duration, then choose Generate story. Settings toggles the instrumental score for new recordings. Explore has six original narrated samples. Open any story to play, seek, read its transcript or download the MP3.

## Run

On Linux x86-64 with Node.js 24, npm, Python 3.12 with venv, curl, sha256sum and FFmpeg including ffprobe, run these commands from this directory.

```sh
bash setup.sh
npm start
```

Open http://localhost:3000. Setup renders six narrated demo MP3s locally and downloads dependencies and about 1.1 GB of models. Allow several GB of free disk and 8 GB RAM. No API key required. The setup verifies the downloaded models against models.sha256. A checksum mismatch should be investigated before using updated models. To rebuild after frontend edits use npm run build. Restart npm start after server edits.

## Implementation

React and TypeScript use Vite for bundling. Express serves the compiled UI, submits one generation job at a time, and streams MP3s with byte range support. The local Qwen model runs through node-llama-cpp on two CPU threads. Piper synthesizes the story, and FFmpeg normalizes the narration and optionally mixes in the original 65-second score. A Web Audio analyser drives the live spectrum. Genre determines which of four covers is used. Samples can be rebuilt with node samples.js followed by npm run build.

Generated MP3 and JSON pairs are in library/. Back up this folder before replacing a workspace. Browser storage holds bookmarks and score preference. A generation continues if the tab closes but is interrupted by server shutdown. Generated fiction can be uneven, contain unexpected material or finish early. Duration targets are approximate.

This is a single-user application. The server binds to all interfaces for cloud previews. Keep access private. Anyone with server access can view and delete the shared library. Before a public launch add authentication, per-user storage, quotas, moderation, job persistence and monitoring. Check applicable model and voice licenses before redistribution or commercial use.

## Tests

With the app running and Chromium installed at /usr/bin/chromium or CHROME set to its executable, run npm test for responsive layout, playback, seek, download, bookmarks and prompts. Run node flow.js for an inference test that creates then deletes its own story. Run the latter in an idle test instance.

## Sources

- [Qwen2.5 1.5B Instruct Q4_K_M](https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF)
- Piper voices [Lessac, displayed as Iris](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium) and [Alan](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/alan/medium)
- Original instrumental bed and six sound effects generated with Sound. Cover images and panoramic adaptation of the supplied reference created with ImageGen. Inter, Manrope and Instrument Serif are served locally through Fontsource.


## Version 2

Run `npm run test:audio` against an idle running server to check the narration workflow with adaptive delivery, effects and music enabled and disabled. The test removes its own recordings. Existing stories need no migration. Select **Sound** in the studio to change settings for future recordings. Only English narration is supported.
