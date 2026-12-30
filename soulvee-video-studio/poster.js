// The EFR look: the words themselves are the equaliser.
// Every line of lettering is stretched to fill the frame, and the lines trade height on the beat.
const BPM = 112;
const SIXTEENTH = 60 / BPM / 4;
export const BAR = SIXTEENTH * 16;
// When each hit lands, counted in sixteenths of a bar.
const PATTERNS = { four: [0, 4, 8, 12], clave: [0, 3, 6, 10, 12], shuffle: [0, 4, 7, 10, 12, 15], bounce: [0, 3, 6, 8, 11, 14] };
const X = 44, WIDTH = 992, TOP = 120, HEIGHT = 1470, GAP = 26;

// Turns a word into a drawn shape, so it can be stretched to any height.
function shape(font, word) {
  const run = font.layout(word.toUpperCase());
  let pen = 0, d = '', box = [Infinity, Infinity, -Infinity, -Infinity];
  run.glyphs.forEach((g, i) => {
    const b = g.path.bbox;
    if (b.maxX > b.minX) {
      d += g.path.translate(pen, 0).toSVG();
      box = [Math.min(box[0], b.minX + pen), Math.min(box[1], b.minY), Math.max(box[2], b.maxX + pen), Math.max(box[3], b.maxY)];
    }
    pen += run.positions[i].xAdvance * 0.96;
  });
  return { d, x: box[0], top: box[3], w: box[2] - box[0], h: box[3] - box[1] };
}

export function poster(video, font, esc) {
  let at = 0; const html = [], js = [];
  video.screens.forEach((sc, n) => {
    const start = +at.toFixed(4), length = sc.bars * BAR; at += length;
    const rows = sc.rows.map((w) => shape(font, w)), space = HEIGHT - GAP * (rows.length - 1);
    const place = (shares) => { const sum = shares.reduce((a, b) => a + b); let y = TOP; return shares.map((s) => { const h = space * s / sum, r = { y: +y.toFixed(1), k: +(h / 1000).toFixed(4) }; y += h + GAP; return r; }); };
    const even = place(rows.map(() => 1));
    html.push(`<section id="p${n}" class="clip poster" data-start="${start}" data-duration="${length.toFixed(4)}" data-track-index="1" style="background:${sc.ground};color:${sc.ink}">
      <svg viewBox="0 0 1080 1920" width="1080" height="1920">${rows.map((r, i) => `<g id="p${n}r${i}"><path fill="currentColor" d="${r.d}" transform="scale(${WIDTH / r.w} ${-1000 / r.h}) translate(${-r.x} ${-r.top})"/></g>`).join('')}</svg></section>`);
    rows.forEach((_, i) => js.push(`gsap.set('#p${n}r${i}', { x: ${X}, y: ${even[i].y}, scaleY: ${even[i].k}, transformOrigin: '0 0', svgOrigin: '0 0' });`));
    let hit = 0;
    for (let bar = 0; bar < sc.bars; bar++) for (const s of PATTERNS[sc.beat]) {
      // The first hit of the video is skipped, so the cover image shows every word at full size.
      if (n || bar || s) {
        const big = hit % rows.length, to = place(rows.map((_, i) => (i === big ? 3.4 : 1)));
        rows.forEach((_, i) => js.push(`tl.to('#p${n}r${i}', { y: ${to[i].y}, scaleY: ${to[i].k}, duration: ${(SIXTEENTH * 1.7).toFixed(3)}, ease: 'power3.out', overwrite: 'auto' }, ${(start + bar * BAR + s * SIXTEENTH).toFixed(4)});`));
        hit++;
      }
    }
  });
  const e = video.end, start = +at.toFixed(4), length = +(e.bars * BAR).toFixed(4), word = shape(font, e.word);
  const tagSize = Math.floor(WIDTH / (font.layout(e.tag).advanceWidth / font.unitsPerEm - 0.03 * e.tag.length));
  html.push(`<section id="last" class="clip poster" data-start="${start}" data-duration="${length}" data-track-index="1" style="background:${e.ground};color:${e.ink}">
    <svg viewBox="0 0 1080 1920" width="1080" height="1920"><g id="lastword"><path fill="currentColor" d="${word.d}" transform="scale(${WIDTH / word.w} ${-1000 / word.h}) translate(${-word.x} ${-word.top})"/></g></svg>
    <div class="follow"><p>${esc(e.small)}</p><h1 style="font-size:${tagSize}px">${esc(e.tag)}</h1></div>
    <div class="by"><img src="smc-icon.png" alt="" width="84"><span>${esc(e.by)}</span></div></section>`);
  js.push(`gsap.set('#lastword', { x: ${X}, y: ${TOP}, scaleY: .18, svgOrigin: '0 0' });
    tl.to('#lastword', { scaleY: .82, duration: ${(SIXTEENTH * 4).toFixed(3)}, ease: 'power4.out' }, ${start});
    tl.from('.follow, .by', { y: 60, autoAlpha: 0, duration: .35, ease: 'power3.out', stagger: .1 }, ${(start + SIXTEENTH * 2).toFixed(3)});`);
  return {
    end: +(start + length).toFixed(4), html: html.join('\n'), js: js.join('\n'),
    css: `.poster{position:absolute;inset:0;width:1080px;height:1920px}.poster svg{position:absolute;inset:0}
.follow{position:absolute;left:44px;top:1010px;width:992px}.follow p{font-size:44px}.follow h1{margin-top:14px;letter-spacing:-.03em;white-space:nowrap}
.by{position:absolute;left:44px;top:1290px;display:flex;align-items:center;gap:24px;font-size:34px}`,
  };
}
