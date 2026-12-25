# AI-generated footage

The studio makes designed, animated videos. Lagos Time Boyz also needs filmed-looking scenes, and those come from an AI model that needs a strong NVIDIA graphics card.

## Which of the six tools to use

Checked against each project's own documentation and licence on 25 December 2026.

| Tool | Verdict | Why |
| --- | --- | --- |
| HyperFrames | **Use now, all brands** | No graphics card. Apache 2.0, free for commercial use. |
| Wan2GP | **Use for Lagos Time Boyz** | Runs many video models from one screen, some on cards with as little as 4 GB of memory. You may sell what you make. It asks for a credit when you sell or license a video directly. Each model inside has its own licence. |
| LTX-2 | **Use inside Wan2GP** | Makes picture and sound together. Free for commercial use below $10m yearly revenue. |
| Remotion | Not needed | Does the same job as HyperFrames. Free for companies of up to 3 people, paid above that. |
| HunyuanVideo 1.5 | **Avoid** | The licence bans using or showing its videos in the EU, UK and South Korea. A public post reaches all three. |
| Open-Sora 2.0 | Skip | Its own tests used about 52 GB of graphics memory for a 256x256 video. Home cards have far less. |

## Prompt 1: set it up

Paste this into Claude Code **on the computer that has the graphics card**:

> Set up Wan2GP (github.com/deepbeepmeep/Wan2GP) so I can generate videos locally for Lagos Time Boyz.
> Check my system first: graphics card, graphics memory, RAM and free disk space. Tell me in plain English whether it is strong enough, and stop there if it is not.
> If it is, explain each thing before you install it. Then choose an LTX-2 or Wan model that fits my card, tell me the download size and check that its licence allows commercial use in Nigeria and worldwide posting. Do not use HunyuanVideo.
> Finish by making one 5-second vertical test clip and showing me how to run it myself.

## Prompt 2: make a scene

> Make a 5-second vertical clip for Lagos Time Boyz.
> Year and place: [for example 1977, Tinubu Square]
> Who is in it: [paste the approved description from the Character Database]
> What happens: [one action only]
> Camera: [for example slow push in, eye level]
> Before generating, list the period details you are relying on (vehicles, clothing, signs, buildings) so I can check them. No readable text in the shot.

## Prompt 3: put it in a branded video

> Put this clip behind the Lagos Time Boyz teaser in soulvee-video-studio, render it and show me stills before I post anything.

## No strong graphics card?

Don't buy one yet. Designed videos cover every brand today, and phone footage works as a background. When an episode needs generated scenes, renting a graphics card by the hour lets you test the idea first.
