---
name: yt-dlp
description: Download video, audio, subtitles, thumbnails or metadata from YouTube and the other sites yt-dlp supports. Use when asked to download or save a video, extract MP3 audio, get a transcript or captions, clip a section, or read a video's or playlist's details from a link.
---

# yt-dlp

A guide to the [yt-dlp](https://github.com/yt-dlp/yt-dlp) command-line program. This skill is not part of that project.

## Set up

Cloud sessions start without the program, so check for it first:

```bash
command -v yt-dlp || python3 -m pip install -U "yt-dlp[default,curl-cffi]"
command -v ffmpeg ffprobe   # needed to merge, convert and clip
```

YouTube also needs a JavaScript runtime. yt-dlp uses Deno by default; with Node, add `--js-runtimes node`.

## Rules

- Download only what the person owns, has permission to use, or may lawfully save. Do not bypass DRM or paywalls.
- Quote every URL. Add `--no-playlist` unless they asked for the whole playlist.
- Look before downloading: check the title, length and size, and confirm with the person before a large playlist or channel.
- Use `--cookies` or `--cookies-from-browser` only when the person asks for it. Cookies are credentials: never print or commit them.
- Keep downloaded media out of git.

## Recipes

Inspect without downloading:

```bash
yt-dlp --no-playlist --simulate --print "%(title)s | %(duration_string)s | %(uploader)s" "URL"
yt-dlp --no-playlist -F "URL"                             # available formats
yt-dlp --flat-playlist --print "%(title)s | %(url)s" "URL" # list a playlist
```

Video as MP4, up to 1080p:

```bash
yt-dlp --no-playlist -S "res:1080,ext:mp4:m4a" --merge-output-format mp4 \
  -P downloads -o "%(title).150B [%(id)s].%(ext)s" "URL"
```

Audio as MP3, in its own folder: `-x` deletes its source video, including one saved there earlier under the same name.

```bash
yt-dlp --no-playlist -x --audio-format mp3 --audio-quality 0 -P downloads/audio "URL"
```

Subtitles only, including automatic captions (avoid `en.*`: it also requests many translated tracks, and YouTube answers 429):

```bash
yt-dlp --no-playlist --skip-download --write-subs --write-auto-subs \
  --sub-langs "en,en-orig" --convert-subs srt -P downloads "URL"
```

One section (`--force-keyframes-at-cuts` is accurate but slower, as it re-encodes):

```bash
yt-dlp --no-playlist --download-sections "*00:01:00-00:01:30" --force-keyframes-at-cuts -P downloads "URL"
```

Thumbnail, or full metadata:

```bash
yt-dlp --no-playlist --skip-download --write-thumbnail --convert-thumbnails jpg -P downloads "URL"
yt-dlp --no-playlist --skip-download --write-info-json -P downloads "URL"
```

For any other option, read `yt-dlp --help`.

## When it fails

| Message | Meaning |
| --- | --- |
| `Tunnel connection failed: 403` | The session's network settings block the site. The person must allow the host; retrying will not help. YouTube's media files come from changing `*.googlevideo.com` hosts, separate from `www.youtube.com`. |
| `Sign in to confirm you're not a bot` | The site distrusts this IP address, common on cloud servers. Suggest running it on the person's own computer. |
| `No supported JavaScript runtime` | Install Deno, or add `--js-runtimes node`. |
| Extractor errors on a site that used to work | Update: `python3 -m pip install -U "yt-dlp[default,curl-cffi]"`. |
