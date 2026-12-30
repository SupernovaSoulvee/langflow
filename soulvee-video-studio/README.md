# Soulvee Video Studio

Makes vertical 1080x1920 videos for every Soulvee brand. You write the words, it does the design and animation. There is no subscription, no per-video fee and no graphics card needed.

It is based on the process in [6 FREE AI Video Generators](https://youtube.com/shorts/aZEVT3qxDIQ) by Sabrina Ramonov: pick a free video tool, then have Claude Code check the computer, install it and run it. This studio uses HyperFrames, tool 3 on that list.

## Make a video with Claude

Open this repository in Claude Code and ask in your own words:

- "Make an EFR video for the new mix. It's 60 minutes of amapiano."
- "Make the Aquarius video for the Emporium."
- "Make an SMC video aimed at hotel owners."

## Make one yourself

A terminal is the window where you type commands. You need Node.js 22.19 or newer (it runs the scripts) and FFmpeg (it writes the video file).

| Type this | What it does |
| --- | --- |
| `npm install` | Downloads the tools. Needed once. |
| `node make.js all` | Makes every video |
| `node make.js efr-new-mix` | Makes one video |
| `node make.js emporium-zodiac --sign leo` | Makes the Emporium video for any of the 12 signs |
| `node make.js efr-new-mix --draft` | Makes a faster, rougher version for checking |

Finished videos land in `renders/`.

## Change the words

Each video is a small text file in `videos/`. Copy one, rename it and edit the lines.

- `lines`: the big words. Two to four words a line reads best. The size adjusts to fit.
- `small`: the coloured line underneath
- `seconds`: how long that screen stays up
- `cta`: the closing screen. The Soulveetainment Media Consults logo and WhatsApp number are added to it for you. The number is kept in `brands.json`.
- `"show": "cover"`: shows the product cover on that screen, and `"show": "cover-close"` zooms in on it. The picture is named in `cover` and kept in `brand/`.

The EFR video works differently. The words stretch to the beat at 112 BPM, so a track at that speed lands on every move.

- `rows`: one word per line, filling the frame
- `bars`: how many bars the screen lasts
- `beat`: `four`, `clave`, `shuffle` or `bounce`
- `ground` and `ink`: background and lettering colours

## Logo and tag

Every video carries the Soulveetainment Media Consults logo. Only EFR carries the @SupernovadjSoulvee tag.

## Add music or footage

Put the file in `assets/`, then add its name near the top of the video's text file:

    "music": "efr-mix-clip.mp3",
    "background": "lagos-street.mp4",

The videos are silent until you add music. The background clip needs to be at least as long as the video, not counting the closing screen. Files in `assets/` stay on your computer and are never uploaded to GitHub, because this repository is public.

## What each file is for

- `brands.json`: the name and colours of each brand
- `motifs.js`: the animations for every brand except EFR
- `poster.js`: the EFR lettering that moves on the beat
- `brand/`: the logo and product covers
- `make.js`: puts words, brand and animation together and renders the video
- `GENERATED-FOOTAGE.md`: how to add AI-generated scenes, for Lagos Time Boyz

HyperFrames is Apache 2.0, which allows commercial use. Syne, JetBrains Mono and Noto Sans Symbols are open-licensed fonts.
