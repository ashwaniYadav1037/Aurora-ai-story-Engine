# Aurora · AI Story Engine v2

Generate a short story from an idea or narrate up to 3,000 characters of your own English text. Aurora runs locally and exports an MP3 without API keys.

## Listen to your own writing

| Narrate text | Jump to a sentence |
| --- | --- |
| [![Narration studio with a short passage](docs/narrate.png)](docs/narrate.png) | [![Playing a passage with a timestamped transcript](docs/timeline.png)](docs/timeline.png) |

Try **Narrate text → Try a passage → Create audio**. Open **Read transcript** and select “Run!” to hear the change in pace. Under **Sound**, switch adaptive narration, scene effects and music on or off independently.

Delivery uses punctuation and keyword rules. Six original effects match common scene cues. [See the audio pipeline](docs/flow.md).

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
