# Aurora · AI Story Engine

Turn a story idea into a narrated MP3 on your own machine. Pick a genre, narrator and target length. Aurora writes the story, records the narration and mixes in an optional instrumental score. No API keys required.

## From prompt to playback

| Studio | Generated story |
| --- | --- |
| [![A mystery prompt about a violinist in the Aurora studio](docs/studio.png)](docs/studio.png) | [![Playing the resulting story with a live audio spectrum and MP3 download](docs/player.png)](docs/player.png) |

Click either screenshot for the full view. Both were captured during the same generation run.

## How Aurora differs

[NovelAI](https://novelai.net/) focuses on collaborative writing and worldbuilding. [ElevenLabs Studio](https://elevenlabs.io/studio) offers fine control over voice, music and effects on separate tracks. Aurora combines writing and audio production in one local workflow for short fiction. The trade-off is a smaller toolset with two English voices and one shared score.

## Run locally

Linux x86-64 · Node.js 24 · Python 3.12 with venv · FFmpeg · curl · sha256sum

```bash
bash setup.sh
npm start
```

Open [localhost:3000](http://localhost:3000). Setup downloads about 1.1 GB of models and renders six demos. Keep the server private because anyone with access can read and delete stories.

**Voice licensing** — [Alan’s model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/alan/medium/MODEL_CARD) flags a noncommercial restriction. Review [both voices and setup details](docs/setup.md) before reuse.
