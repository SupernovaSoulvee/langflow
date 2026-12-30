// Turns videos/<name>.json into renders/<name>.mp4
//   node make.js <name> [--sign leo] [--draft]     one video
//   node make.js all                               every video
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import { motifs, SIGNS } from './motifs.js';
import { poster } from './poster.js';

const root = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const signAt = args.indexOf('--sign');
const signArg = signAt >= 0 ? args[signAt + 1] : null;
const target = args[0];
const names = readdirSync(join(root, 'videos')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
if (!target || (target !== 'all' && !names.includes(target))) {
  console.error(`Say which video to make: all, or one of ${names.join(', ')}`);
  process.exit(1);
}
const brands = JSON.parse(readFileSync(join(root, 'brands.json')));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONTS = { 'syne.woff2': 'syne/files/syne-latin-800-normal.woff2', 'mono.woff2': 'jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2', 'symbols.woff2': 'noto-sans-symbols/files/noto-sans-symbols-symbols-700-normal.woff2' };

const syne = fontkit.openSync(join(root, 'node_modules/@fontsource', FONTS['syne.woff2']));
// Real width of a line at 1px type size, less the letter-spacing set in the style sheet.
const widthOf = (t) => syne.layout(t).advanceWidth / syne.unitsPerEm - 0.025 * t.length;

const strip = Array.from({ length: 20 }, (_, i) => `<path d="M${i * 60} 44 L${i * 60 + 30} 0 L${i * 60 + 60} 44Z" fill="${i % 3 === 2 ? 'var(--second)' : 'var(--accent)'}"/>`).join('');
const sceneCss = `#bg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
#shade{position:absolute;inset:0;background:var(--ink);opacity:.62}
#picture{position:absolute;left:0;top:235px;width:1080px;height:780px}
.art{display:block}
#name{position:absolute;left:90px;top:140px;display:flex;align-items:center;gap:22px;font-size:32px}
.strip{position:absolute;left:0;width:1200px;height:44px}
.words{position:absolute;left:90px;top:1120px;width:850px}
.mask{display:block;overflow:hidden;padding-bottom:.14em;margin-bottom:-.14em;white-space:nowrap}
.line{display:block}
.small{margin-top:26px;color:var(--accent)}
#flood{position:absolute;inset:0;background:#FFF8EF}
/* The logo has dark purple lettering, so the closing screen is always light. */
#sign{position:absolute;left:0;top:800px;width:1080px;text-align:center;color:var(--ink)}#sign img{display:block;margin:0 auto}#sign p{margin-top:44px;font-size:60px;line-height:1;letter-spacing:-.02em}
#cover{position:absolute;left:0;top:0;width:1080px;height:1180px;overflow:hidden}#coverimg{position:absolute;left:160px;top:90px;width:760px;transform-origin:50% 0;border-radius:6px}
.under{top:1230px}
.cta{top:290px;color:var(--ink)}
.cta .small{color:var(--ink);font-size:46px;margin-top:48px}
.cta .note{margin-top:18px;font-size:34px}
.rows{position:relative;margin:30px 0 0 90px;width:900px}
.row{position:relative;display:flex;align-items:center;gap:26px;height:116px;margin-bottom:22px;padding:0 32px;background:#262330;border-radius:14px;font-size:33px;white-space:nowrap}
.row b{flex:1}.dot{width:20px;height:20px;border-radius:50%;background:currentColor}
.tag{position:relative;width:150px;height:44px;font-size:30px}.tag em{position:absolute;right:0;font-style:normal}.was{color:var(--second)}
.same{height:104px;margin-bottom:22px}
#count{position:absolute;left:0;top:190px;color:var(--accent)}#count strong{display:block;font:800 255px/1 Syne;letter-spacing:-.04em;font-variant-numeric:tabular-nums}#count span{color:#fff;font-size:44px}
text{font-family:'JetBrains Mono';font-weight:700;text-anchor:middle}
.num{font-size:38px;fill:#fff}.freq{font-family:Syne;font-weight:800;font-size:210px;fill:var(--accent)}
.year{font-family:Syne;font-weight:800;font-size:235px;fill:var(--accent)}
.glyph{font-family:'Noto Sans Symbols';font-size:78px;dominant-baseline:central}.glyph.big{font-size:360px;fill:var(--ink)}
`;

// The outer page every video shares: fonts, base style and the timeline.
function page({ id, brand, end, css, body, js }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(brand.name)}</title><meta name="viewport" content="width=1080,height=1920"><link rel="icon" href="data:,">
<style>
@font-face{font-family:Syne;font-weight:800;src:url(syne.woff2)}
@font-face{font-family:'JetBrains Mono';font-weight:700;src:url(mono.woff2)}
@font-face{font-family:'Noto Sans Symbols';font-weight:700;src:url(symbols.woff2)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden;background:${brand.ground ?? '#14100E'}}
#stage{--accent:${brand.accent ?? '#fff'};--second:${brand.second ?? '#fff'};--ink:${brand.ground ?? '#14100E'};position:relative;width:1080px;height:1920px;overflow:hidden;background:var(--ink);color:#fff;font:700 38px/1.35 'JetBrains Mono',monospace}
h1{font:800 120px/1.02 Syne,sans-serif;letter-spacing:-.025em}
${css}
</style></head><body>
<div id="stage" data-composition-id="${id}" data-start="0" data-duration="${end}" data-width="1080" data-height="1920">
${body}
<script src="gsap.min.js"></script>
<script>
const tl = gsap.timeline({ paused: true }), ACCENT = '${brand.accent ?? ''}', INK = '${brand.ground ?? ''}';
${js}
window.__timelines = window.__timelines || {}; window.__timelines['${id}'] = tl;
</script></div></body></html>`;
}

function build(name) {
  const video = JSON.parse(readFileSync(join(root, 'videos', `${name}.json`)));
  const brand = brands[video.brand];
  if (!brand) throw new Error(`${name}: brand "${video.brand}" is not in brands.json`);
  const sign = signArg ?? video.sign;
  if (brand.motif === 'zodiac' && !SIGNS[sign]) throw new Error(`"${sign}" is not a sign. Use one of ${Object.keys(SIGNS).join(', ')}`);
  const fill = (t) => (sign ? t.replaceAll('{Sign}', sign[0].toUpperCase() + sign.slice(1)).replaceAll('{dates}', SIGNS[sign][0]) : t);

  const id = brand.motif === 'zodiac' ? `${name}-${sign}` : name;
  const dir = join(root, 'build', id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [to, from] of Object.entries(FONTS)) copyFileSync(join(root, 'node_modules/@fontsource', from), join(dir, to));
  copyFileSync(join(root, 'node_modules/gsap/dist/gsap.min.js'), join(dir, 'gsap.min.js'));
  const asset = (file) => {
    if (!file) return null;
    const from = join(root, 'assets', file);
    if (!existsSync(from)) throw new Error(`${name}: put ${file} in the assets folder first`);
    copyFileSync(from, join(dir, basename(file)));
    return basename(file);
  };
  const music = asset(video.music), clip = asset(video.background);

  for (const f of ['smc-logo.webp', 'smc-icon.png', video.cover].filter(Boolean)) copyFileSync(join(root, 'brand', f), join(dir, f));
  const audio = (end) => (music ? `<audio id="music" data-start="0" data-duration="${end}" data-track-index="9" data-volume="0.8" src="${music}"></audio>` : '');

  if (brand.motif === 'poster') {
    const p = poster(video, syne, esc);
    writeFileSync(join(dir, 'index.html'), page({ id, brand, end: p.end, css: p.css, body: p.html + audio(p.end), js: p.js }));
    return { id, dir };
  }

  const scenes = [...video.scenes, { ...video.cta, cta: true }];
  const s = []; let end = 0;
  for (const sc of scenes) { s.push(+end.toFixed(2)); end += sc.seconds; }
  end = +end.toFixed(2);
  const ctaAt = s.at(-1);
  const art = motifs[brand.motif]({ s, end: ctaAt, sign, dial: video.scenes.findIndex((x) => x.show === 'dial') });

  // Size each scene so its widest line fits between the app buttons on the right and the left margin.
  const size = (sc) => { const widest = Math.max(...sc.lines.map((l) => widthOf(fill(l)))); return Math.floor(Math.min(sc.cta ? 170 : 128, 835 / widest, (sc.cta ? 400 : 470) / (sc.lines.length * 1.02))); };
  // From its first screen onward the product cover replaces the drawing.
  const coverAt = scenes.findIndex((x) => x.show === 'cover'), closeAt = scenes.findIndex((x) => x.show === 'cover-close');
  const artEnd = coverAt >= 0 ? s[coverAt] : +(ctaAt + 0.3).toFixed(2);
  const words = scenes.map((sc, i) => `<section id="s${i}" class="clip words${sc.cta ? ' cta' : ''}${coverAt >= 0 && i >= coverAt && !sc.cta ? ' under' : ''}" data-start="${s[i]}" data-duration="${sc.seconds}" data-track-index="3">
    <h1 style="font-size:${size(sc)}px">${sc.lines.map((l) => `<span class="mask"><span class="line">${esc(fill(l))}</span></span>`).join('')}</h1>
    ${sc.small ? `<p class="small">${esc(fill(sc.small))}</p>` : ''}${sc.note ? `<p class="note">${esc(fill(sc.note))}</p>` : ''}</section>`).join('\n');

  const body = `${clip ? `<video id="bg" class="clip" data-start="0" data-duration="${ctaAt}" data-track-index="0" src="${clip}" muted playsinline></video><div id="shade"></div>` : ''}
<div id="picture" class="clip" data-start="0" data-duration="${artEnd}" data-track-index="1">${art.html}</div>
<div id="name"><img src="smc-icon.png" alt="" width="66">${esc(brand.name)}</div>
<svg id="strip" class="strip" style="top:1042px" viewBox="0 0 1200 44">${strip}</svg>
${coverAt >= 0 ? `<div id="cover" class="clip" data-start="${s[coverAt]}" data-duration="${+(ctaAt + 0.3 - s[coverAt]).toFixed(2)}" data-track-index="4"><img id="coverimg" src="${video.cover}" alt=""></div>` : ''}
<div id="flood" class="clip" data-start="${ctaAt}" data-duration="${scenes.at(-1).seconds}" data-track-index="2"></div>
${words}
<div id="sign" class="clip" data-start="${ctaAt}" data-duration="${scenes.at(-1).seconds}" data-track-index="5"><img src="smc-logo.webp" alt="Soulveetainment Media Consults" width="860"><p>WhatsApp ${esc(brands.closing.whatsapp)}</p></div>
${audio(end)}`;
  const js = `${JSON.stringify(s)}.forEach((t, i) => {
  // The opening words are already in place on frame 0, so the cover image is never blank.
  if (i) tl.from('#s' + i + ' .line', { yPercent: 105, duration: .5, ease: 'power4.out', stagger: .09 }, t + .02);
  if (document.querySelector('#s' + i + ' p')) tl.from('#s' + i + ' p', { opacity: 0, duration: .3, stagger: .12 }, t + .55);
  if (i) tl.fromTo('#strip', { x: 0 }, { x: -60, duration: .4, ease: 'power3.out', immediateRender: false }, t);
});
tl.fromTo('#flood', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .28, ease: 'power3.out' }, ${ctaAt});
tl.set('#strip', { autoAlpha: 0 }, ${coverAt >= 0 ? s[coverAt] : `${ctaAt} + .3`});
tl.from('#sign p', { autoAlpha: 0, y: 30, duration: .35, ease: 'power3.out' }, ${ctaAt} + .7);
tl.from('#sign img', { scale: .82, autoAlpha: 0, duration: .7, ease: 'power3.out' }, ${ctaAt} + .25);
${coverAt >= 0 ? `tl.set('#name', { autoAlpha: 0 }, ${s[coverAt]});
tl.from('#coverimg', { y: 1200, rotation: 5, duration: .6, ease: 'power3.out' }, ${s[coverAt]});` : ''}
${closeAt >= 0 ? `tl.to('#coverimg', { scale: 1.42, y: -390, duration: .7, ease: 'power3.inOut' }, ${s[closeAt]});` : ''}
${art.js}`;
  writeFileSync(join(dir, 'index.html'), page({ id, brand, end, css: sceneCss, body, js }));
  return { id, dir };
}

const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1' };
mkdirSync(join(root, 'renders'), { recursive: true });
for (const name of target === 'all' ? names : [target]) {
  const { id, dir } = build(name);
  if (args.includes('--no-render')) { console.log(`Built ${dir}`); continue; }
  const out = join(root, 'renders', `${id}.mp4`);
  execFileSync('npx', ['hyperframes', 'render', dir, '-o', out, '-f', '30', '-q', args.includes('--draft') ? 'draft' : 'looks', '--quiet'], { cwd: root, env, stdio: 'inherit' });
  console.log(`Made ${out}`);
}
