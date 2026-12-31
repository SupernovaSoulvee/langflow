---
name: ffmpeg
description: Edit video and audio files with FFmpeg. Use when asked to make a vertical Short/Reel/TikTok from a video, burn in captions, add a logo or watermark, trim, join, compress, convert, change speed, add music, fix loudness, extract audio, grab a thumbnail, or make a GIF.
---

# FFmpeg

Recipes for finished media files. To build animated videos from code, use the Remotion skills instead.

## Workflow

1. Check the tool: `ffmpeg -version`. If missing: `apt-get install -y ffmpeg` (Linux) or `brew install ffmpeg` (Mac).
2. Inspect every input (first recipe) before choosing a command: size, length, frame rate, and whether it has audio.
3. Never write over the source file. Save to a new name; `-n` makes FFmpeg refuse to replace an existing file. Use `-y` only on files you made.
4. For long videos, try the command on a few seconds first by adding `-t 5` before the output.
5. Check the result: inspect it again, extract a frame, and look at it. Confirm captions and logos are readable and nothing important is cropped.

Set the variables each recipe names, and keep the quotes so paths with spaces work.

## Inspect

```bash
# recipe: inspect
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate:stream_side_data=rotation -of default=nw=1 "$IN"
```

A rotation of 90 or -90 means the video displays with width and height swapped. FFmpeg applies the rotation when re-encoding.

## Vertical 9:16 (Shorts, Reels, TikTok)

Whole picture kept, blurred background fills the space. The safe default:

```bash
# recipe: vertical-blur
ffmpeg -n -i "$IN" -filter_complex "[0:v]split[a][b];[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=10:2,scale=1080:1920,setsar=1[bg];[b]scale=1080:1920:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 20 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

Full screen, sides cropped. Use when the subject stays centred. To follow an off-centre subject, change the crop x value: `0` is left, `iw-ow` is right.

```bash
# recipe: vertical-crop
ffmpeg -n -i "$IN" -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-ow)/2:0,setsar=1,format=yuv420p" -map 0:v:0 -map 0:a? -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

For square, use 1080:1080. For landscape, use 1920:1080.

## Burn in captions

Needs an `.srt` file. FFmpeg does not transcribe speech: if there is no SRT, get a transcript from another tool, or ask for one. Never invent captions.

Run from the folder holding the SRT and use a simple filename, because `:` `'` and `,` in the path break the filter.

```bash
# recipe: captions
ffmpeg -n -i "$IN" -vf "subtitles=$SRT:force_style='FontName=Inter,FontSize=$SIZE,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=1.5,Shadow=0,Alignment=2,MarginV=$MARGIN',format=yuv420p" -map 0:v:0 -map 0:a? -c:v libx264 -crf 20 -c:a copy -movflags +faststart "$OUT"
```

- Vertical: `SIZE=9 MARGIN=60`. This keeps text above the app's buttons. Landscape: `SIZE=18 MARGIN=20`.
- Sizes are relative to a 288-unit-high frame, not pixels.
- Colours are `&HAABBGGRR` (blue, green, red), so yellow is `&H0000FFFF`.
- Keep caption lines short on vertical video: 3 to 6 words.

## Add a logo

Use a PNG with a transparent background. If the user has not supplied the logo file, ask for it; do not redraw it or substitute another. The logo is sized to 15% of the video width, top right. Resize to vertical first, then add the logo.

```bash
# recipe: logo
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$IN" | head -1 | tr -d ,)
ffmpeg -n -i "$IN" -i "$LOGO" -filter_complex "[1:v]scale=$((W*15/100)):-1,format=rgba,colorchannelmixer=aa=0.9[lg];[0:v][lg]overlay=W-w-W*0.04:H*0.04,format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 20 -c:a copy -movflags +faststart "$OUT"
```

Other corners: top left `W*0.04:H*0.04`, bottom left `W*0.04:H-h-H*0.04`, bottom right `W-w-W*0.04:H-h-H*0.04`. Bottom corners collide with app buttons on vertical video.

## Trim

Times are seconds or `HH:MM:SS`. This re-encodes, so the cut is exact.

```bash
# recipe: trim
ffmpeg -n -ss "$START" -i "$IN" -t "$LENGTH" -map 0:v:0 -map 0:a? -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

`-c copy` instead of the codec options is near instant, but the start can shift by a few seconds.

## Join clips

Handles clips of different sizes and frame rates. Set the target size in `WxH` form with `:`. Every clip must have audio; add a silent track first if one has none (next recipe).

```bash
# recipe: join
N="scale=$TARGET:force_original_aspect_ratio=decrease,pad=$TARGET:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p"
A="aresample=48000,aformat=channel_layouts=stereo"
ffmpeg -n -i "$IN" -i "$IN2" -filter_complex "[0:v]$N[v0];[1:v]$N[v1];[0:a]$A[a0];[1:a]$A[a1];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

Example: `TARGET=1920:1080`. For more clips, add an input and matching `[v2][a2]` pairs, and raise `n`.

```bash
# recipe: silent-track
ffmpeg -n -i "$IN" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v:0 -map 1:a -c:v copy -c:a aac -shortest "$OUT"
```

## Compress

Smaller file, good quality. Raise CRF for smaller (28), lower it for better (20).

```bash
# recipe: compress
ffmpeg -n -i "$IN" -map 0:v:0 -map 0:a? -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
```

To fit an upload limit, set `MB` a little under it. Long videos at small sizes look poor; if the video bitrate comes out under about 500k, lower the resolution too.

```bash
# recipe: target-size
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
VK=$(awk -v m="$MB" -v d="$D" 'BEGIN{printf "%d", m*8000*0.96/d-128}')
[ "$VK" -gt 0 ] || { echo "Target too small for this length" >&2; exit 1; }
LOG=$(mktemp -d)/pass
ffmpeg -y -i "$IN" -map 0:v:0 -c:v libx264 -b:v "${VK}k" -pix_fmt yuv420p -pass 1 -passlogfile "$LOG" -an -f null /dev/null &&
ffmpeg -n -i "$IN" -map 0:v:0 -map 0:a? -c:v libx264 -b:v "${VK}k" -pix_fmt yuv420p -pass 2 -passlogfile "$LOG" -c:a aac -b:a 128k -movflags +faststart "$OUT"
```

## Audio

Even out loudness to about -14 LUFS, a common level for social video:

```bash
# recipe: loudness
ffmpeg -n -i "$IN" -map 0:v? -map 0:a:0 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k "$OUT"
```

Background music that dips under speech. The video needs its own audio, and the user needs the right to use the track.

```bash
# recipe: music
ffmpeg -n -i "$IN" -stream_loop -1 -i "$MUSIC" -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit[talk][key];[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.25[m];[m][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];[talk][duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9[a]" -map 0:v:0 -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

Extract to MP3:

```bash
# recipe: mp3
ffmpeg -n -i "$IN" -vn -c:a libmp3lame -q:a 2 "$OUT"
```

## Speed

`SPEED=1.25` is 25% faster. Keep it between 0.5 and 2. The clip needs audio; for a silent one, drop the audio chain and use `-vf`.

```bash
# recipe: speed
ffmpeg -n -i "$IN" -filter_complex "[0:v]setpts=PTS/$SPEED,format=yuv420p[v];[0:a]atempo=$SPEED[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart "$OUT"
```

## Thumbnail and GIF

```bash
# recipe: thumbnail
ffmpeg -n -ss "$START" -i "$IN" -frames:v 1 -update 1 -q:v 2 "$OUT"
```

```bash
# recipe: gif
ffmpeg -n -ss "$START" -t "$LENGTH" -i "$IN" -filter_complex "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" "$OUT"
```

## Common problems

| Symptom | Fix |
|---|---|
| "width/height not divisible by 2" | Add `scale=trunc(iw/2)*2:trunc(ih/2)*2` |
| Plays in VLC but not on a phone or in QuickTime | Re-encode with `-c:v libx264 -pix_fmt yuv420p -c:a aac` |
| "Stream specifier ':a' matches no streams" | The input has no audio; use the silent-track recipe |
| Caption font looks wrong | The font is not installed; choose one from `fc-list : family` |
| `-c:a copy` fails for MP4 | Use `-c:a aac -b:a 192k` |

Combine steps into one command where practical, since every re-encode loses some quality. Usual order: trim, resize, captions, logo, loudness.
