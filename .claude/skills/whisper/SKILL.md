---
name: whisper
description: Transcribe or translate audio and video files locally with OpenAI Whisper. Use when the user wants a transcript, subtitles or captions (SRT/VTT), word timestamps, language detection, or non-English speech translated into English from a recording, podcast, meeting, voice note or video.
metadata:
  source: https://github.com/openai/whisper
---

# Whisper

Speech-to-text that runs on this machine. No API key is needed and the audio is not uploaded anywhere.

## Setup

Check first, and install only what is missing:

```bash
command -v ffmpeg || (apt-get update && apt-get install -y ffmpeg)   # macOS: brew install ffmpeg
command -v whisper || uv tool install openai-whisper                 # or: pip install -U openai-whisper
```

The install pulls in PyTorch, which is several GB on Linux.

The first use of each model downloads its weights from `openaipublic.azureedge.net` to `~/.cache/whisper`. If a sandbox or proxy blocks that host (403 or "tunnel failed"), ask the user to allow it. If they already have a model file, pass its path: `--model /path/to/small.pt`.

## Transcribe

Pass `--model` explicitly, because the default (`turbo`) is slow without a GPU:

```bash
whisper "input.mp4" --model small --language en --output_format all --output_dir transcripts --fp16 False
```

- Video files work directly; ffmpeg extracts the audio.
- `--output_format`: `txt`, `srt`, `vtt`, `tsv`, `json` or `all`.
- Leave out `--language` to detect it from the first 30 seconds. Set it when known.
- `--fp16 False` avoids a warning on CPU. Drop it on a GPU.
- Run long files in the background.

## Choose a model

| Model | Memory | Use for |
|---|---|---|
| `tiny`, `base` | ~1 GB | Quick drafts, clear speech |
| `small` | ~2 GB | Sensible default on CPU |
| `medium` | ~5 GB | Accents, noise, translation |
| `turbo` | ~6 GB | Near-best accuracy, best on a GPU. **Cannot translate** |
| `large` | ~10 GB | Best accuracy, slowest |

For English only, `tiny.en`, `base.en`, `small.en` and `medium.en` tend to be more accurate.

## Common tasks

Translate speech into English (never with `turbo`, which returns the original language):

```bash
whisper input.mp3 --model medium --language Yoruba --task translate --output_dir transcripts
```

Short captions for social video:

```bash
whisper input.mp4 --model small --word_timestamps True --max_line_width 32 --max_line_count 2 --output_format srt --output_dir transcripts
```

Help with names and jargon:

```bash
whisper input.mp3 --model small --initial_prompt "Names: Ada Obi, Langflow, Remotion." --output_dir transcripts
```

Test a short section before a long job:

```bash
ffmpeg -ss 00:05:00 -t 60 -i input.mp4 -vn -ac 1 -ar 16000 sample.wav
```

## Check the result

Read the transcript before handing it over. Whisper can invent text during silence or music, repeat a line in a loop, and misspell names.

- Repetition: retry with `--condition_on_previous_text False`.
- Text invented in silence: retry with `--word_timestamps True --hallucination_silence_threshold 2`.
- Poor accuracy: use a larger model or set `--language`.

Whisper does not identify speakers. Do not add speaker names unless the user supplies them or the content makes them clear. Tell the user which passages are uncertain instead of guessing.
