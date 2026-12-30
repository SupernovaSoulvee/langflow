---
name: soulvee-video
description: Make a branded vertical video for Soulveetainment Media Consults (SMC), DJ Soulvee, Soulvee's Emporium, EFR, Automate It or Lagos Time Boyz. Use when asked for a promo, reel, Short, TikTok, teaser, zodiac drop video or mix announcement for any Soulvee brand.
---

# Soulvee video

The studio is in `soulvee-video-studio/`. Read its README.md first.

1. Pick the brand from `brands.json`. For the Emporium, reuse `emporium-zodiac` with `--sign`.
2. Write `videos/<brand>-<topic>.json`, copying the shape of an existing one. Three screens and a closing screen, 11 to 15 seconds.
   - The first screen is also the cover: a question or a plain statement the viewer recognises.
   - One idea per screen, 2 to 4 words a line, one action on the closing screen.
   - Only EFR shows the @SupernovadjSoulvee tag. Every other video closes on the Soulveetainment Media Consults logo, with no personal tag.
   - Keep that logo on a light background. Its purple lettering disappears on dark.
   - EFR uses `screens` and `end` in place of `scenes` and `cta`. Copy `efr-new-mix.json`.
   - Voice: confident, practical, culturally fluent. Never corporate, never hype without substance.
   - Use only facts the user gave you. Do not invent results, client names, prices, dates or offers. This repository is public, so keep private business details out of it.
3. Run `npm install` in the studio if `node_modules` is missing. In a cloud session, set `HYPERFRAMES_BROWSER_PATH=/opt/pw-browsers/chromium`.
4. Render with `--draft`. Use ffmpeg to pull a still from frame 0 and from the middle of every screen, and look at them. Fix any cut-off words or empty screens.
5. Render again without `--draft` and send the MP4 with a caption for the post.
6. Never publish or schedule it. The user approves every post.

If the user wants realistic generated scenes, follow `GENERATED-FOOTAGE.md`.
