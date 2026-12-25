// One animation per brand. Each returns the drawing (html) and its movement (js).
// `s` holds the start time of every scene, so the picture follows the words.
const GLYPHS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
export const SIGNS = {
  aries: ['21 March to 19 April'], taurus: ['20 April to 20 May'], gemini: ['21 May to 20 June'],
  cancer: ['21 June to 22 July'], leo: ['23 July to 22 August'], virgo: ['23 August to 22 September'],
  libra: ['23 September to 22 October'], scorpio: ['23 October to 21 November'],
  sagittarius: ['22 November to 21 December'], capricorn: ['22 December to 19 January'],
  aquarius: ['20 January to 18 February'], pisces: ['19 February to 20 March'],
};
const svg = (inner) => `<svg class="art" viewBox="0 0 1080 780" width="1080" height="780">${inner}</svg>`;

export const motifs = {
  inbox({ s }) {
    const rows = [['Table for 4 tonight?', 'BOOKED'], ['2 jollof, 1 suya', 'ORDERED'], ['Do you deliver to Lekki?', 'REPLIED'], ['Is the hall free Friday?', 'BOOKED'], ['Hello??', 'REPLIED']];
    return {
      html: `<div class="rows">${rows.map(([t, d]) => `<div class="row"><i class="dot"></i><b>${t}</b><span class="tag"><em class="was">unread</em><em class="now">${d}</em></span></div>`).join('')}</div>`,
      js: `tl.from('.row:not(:first-child)', { x: -1000, duration: .4, ease: 'power3.out', stagger: .4 }, .25);
        gsap.set('.now', { autoAlpha: 0 });
        gsap.utils.toArray('.row').forEach((r, i) => { const t = ${s[1]} + .35 + i * .3;
          tl.set(r.querySelector('.was'), { autoAlpha: 0 }, t).set(r.querySelector('.now'), { autoAlpha: 1 }, t)
            .to(r, { backgroundColor: ACCENT, color: INK, duration: .12 }, t).fromTo(r, { x: 0 }, { x: 34, duration: .1, yoyo: true, repeat: 1, immediateRender: false }, t); });`,
    };
  },

  decks({ s, end, dial }) {
    const grooves = [330, 300, 272, 246, 220, 196, 172].map((r) => `<circle cx="470" cy="400" r="${r}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3"/>`).join('');
    const x = (f) => 90 + (f - 96) * 150;
    const ticks = Array.from({ length: 31 }, (_, i) => { const f = 96 + i * 0.2, big = i % 5 === 0; return `<rect x="${x(f) - 2}" y="${big ? 330 : 365}" width="4" height="${big ? 110 : 60}" fill="#fff" fill-opacity="${big ? .95 : .4}"/>${big ? `<text x="${x(f)}" y="500" class="num">${f.toFixed(0)}</text>` : ''}`; }).join('');
    const t = dial >= 0 ? s[dial] : null;
    return {
      html: svg(`<g id="deck"><g id="disc"><circle cx="470" cy="400" r="360" fill="#17151d"/>${grooves}
          <circle cx="470" cy="400" r="140" fill="var(--accent)"/><path d="M470 260 A140 140 0 0 1 610 400 L470 400Z" fill="var(--second)"/><rect x="462" y="50" width="16" height="70" fill="#fff" fill-opacity=".5"/><circle cx="470" cy="400" r="16" fill="var(--ink)"/></g>
          <g id="arm"><circle cx="940" cy="130" r="58" fill="#2b2835"/><path d="M940 130 L900 470 L770 590" fill="none" stroke="#fff" stroke-width="20" stroke-linejoin="round"/><rect x="726" y="570" width="80" height="46" rx="6" transform="rotate(-42 766 593)" fill="var(--accent)"/></g></g>
        <g id="dial">${ticks}<text id="freq" x="540" y="210" class="freq">96.0</text><rect id="needle" x="-6" y="290" width="12" height="190" fill="var(--accent)"/></g>`),
      js: `tl.fromTo('#disc', { rotation: 0, svgOrigin: '470 400' }, { rotation: ${Math.round(end * 200)}, duration: ${end}, ease: 'none' }, 0);
        tl.from('#arm', { rotation: -24, svgOrigin: '940 130', duration: .7, ease: 'power2.inOut' }, .1);
        gsap.set('#dial', { autoAlpha: 0 });
        ${t === null ? '' : `const f = { v: 96 }, show = () => { document.querySelector('#freq').textContent = f.v.toFixed(1); gsap.set('#needle', { x: 90 + (f.v - 96) * 150 }); }; show();
        tl.set('#deck', { autoAlpha: 0 }, ${t}).set('#dial', { autoAlpha: 1 }, ${t})
          .to(f, { v: 97.7, duration: .8, ease: 'power2.inOut', onUpdate: show }, ${t} + .15).to(f, { v: 100.5, duration: .9, ease: 'power2.inOut', onUpdate: show }, ${t} + 1.65);`}`,
    };
  },

  zodiac({ sign, end }) {
    const n = Object.keys(SIGNS).indexOf(sign);
    const ring = GLYPHS.map((g, i) => { const a = ((i - n) * 30 - 90) * Math.PI / 180; const px = 540 + Math.cos(a) * 325, py = 400 + Math.sin(a) * 325; return `<text x="${px}" y="${py}" class="glyph" transform="rotate(${(i - n) * 30} ${px} ${py})" fill="${i === n ? 'var(--accent)' : '#fff'}" fill-opacity="${i === n ? 1 : .55}">${g}\uFE0E</text>`; }).join('');
    const spokes = GLYPHS.map((_, i) => `<path d="M540 25 L540 140" stroke="#fff" stroke-opacity=".28" stroke-width="3" transform="rotate(${i * 30 + 15} 540 400)"/>`).join('');
    return {
      html: svg(`<g id="ring"><circle cx="540" cy="400" r="375" fill="#17151d" stroke="var(--accent)" stroke-width="6"/>${spokes}${ring}</g><circle cx="540" cy="400" r="260" fill="var(--second)"/><text id="big" x="540" y="400" class="glyph big" fill="var(--ink)">${GLYPHS[n]}\uFE0E</text>`),
      js: `tl.from('#ring', { rotation: -210, svgOrigin: '540 400', duration: 2.2, ease: 'power3.out' }, 0);
        tl.from('#big', { scale: .7, transformOrigin: '50% 50%', duration: 1.4, ease: 'power3.out' }, 0);
        tl.to('#ring', { rotation: 30, svgOrigin: '540 400', duration: ${end - 2.4}, ease: 'none' }, 2.4);`,
    };
  },

  equaliser({ end }) {
    const n = 11, w = 74, gap = 14, beat = 60 / 112 / 2;
    const bars = Array.from({ length: n }, (_, i) => `<rect class="bar" x="${63 + i * (w + gap)}" y="40" width="${w}" height="740" fill="${i % 4 === 1 ? 'var(--second)' : 'var(--accent)'}"/>`).join('');
    // Heights are worked out here, not at random while playing, so every render is identical.
    const steps = Math.ceil(end / beat);
    const h = Array.from({ length: n }, (_, i) => Array.from({ length: steps }, (_, k) => +(0.2 + 0.38 * Math.abs(Math.sin(i * 1.7 + k * 2.3)) + (k % 2 ? 0 : 0.36 * Math.abs(Math.cos(i * 0.9 + k)))).toFixed(3)));
    return {
      html: svg(bars),
      js: `const H = ${JSON.stringify(h)};
        gsap.utils.toArray('.bar').forEach((b, i) => { gsap.set(b, { scaleY: H[i][0], transformOrigin: '50% 100%' });
          for (let k = 1; k < H[i].length; k++) tl.to(b, { scaleY: H[i][k], duration: ${beat.toFixed(4)}, ease: 'power2.out' }, (k - 1) * ${beat.toFixed(4)}); });`,
    };
  },

  replies({ s }) {
    return {
      html: `<div class="rows">${Array.from({ length: 6 }, (_, i) => `<div class="row same" style="z-index:${6 - i}"><b>Good evening, here is the price list</b></div>`).join('')}<div id="count"><strong>6</strong><span>sent for you</span></div></div>`,
      js: `tl.from('.row:not(:first-child)', { x: 1080, duration: .35, ease: 'power3.out', stagger: .38 }, .2);
        gsap.set('#count', { autoAlpha: 0 });
        gsap.utils.toArray('.row').forEach((r, i) => tl.to(r, { y: -i * 126, duration: .5, ease: 'power3.inOut' }, ${s[1]} + .1));
        tl.to('.row', { backgroundColor: ACCENT, color: INK, duration: .15 }, ${s[1]} + .6);
        const c = { v: 1 }, num = document.querySelector('#count strong'), show = () => { num.textContent = Math.round(c.v); }; show();
        tl.set('#count', { autoAlpha: 1 }, ${s[1]} + .6).to(c, { v: 250, duration: 4, ease: 'power1.in', onUpdate: show }, ${s[1]} + .6);`,
    };
  },

  danfo({ end }) {
    const win = [150, 300, 450, 600].map((x) => `<rect x="${x}" y="395" width="125" height="95" rx="10" fill="#17151d"/>`).join('');
    const wheel = (x) => `<g class="wheel"><circle cx="${x}" cy="668" r="66" fill="#17151d" stroke="#fff" stroke-width="8"/><rect x="${x - 5}" y="620" width="10" height="96" fill="#fff"/><rect x="${x - 48}" y="663" width="96" height="10" fill="#fff"/></g>`;
    return {
      html: svg(`<text id="year" x="540" y="215" class="year">1999</text>
        <g id="road">${Array.from({ length: 24 }, (_, i) => `<rect x="${i * 180}" y="748" width="110" height="12" fill="#fff" fill-opacity=".6"/>`).join('')}</g>
        <g id="bus"><path d="M110 660 V390 Q110 350 150 350 H800 Q845 350 870 390 L925 500 Q970 510 970 550 V660Z" fill="#F5B82E"/><rect x="110" y="520" width="860" height="22" fill="#17151d"/><rect x="110" y="562" width="860" height="22" fill="#17151d"/>${win}<path d="M750 395 H800 Q825 395 838 420 L872 490 H750Z" fill="#17151d"/><rect x="935" y="600" width="35" height="26" fill="#fff"/>${wheel(290)}${wheel(790)}</g>`),
      js: `tl.fromTo('#road', { x: 0 }, { x: -1800, duration: ${end}, ease: 'none' }, 0);
        gsap.utils.toArray('.wheel').forEach((w, i) => tl.fromTo(w, { rotation: 0, svgOrigin: (i ? 790 : 290) + ' 668' }, { rotation: 1560, duration: ${end}, ease: 'none' }, 0));
        tl.to('#bus', { y: -7, duration: .18, yoyo: true, repeat: ${Math.floor(end / 0.18) - 1}, ease: 'sine.inOut' }, 0);
        const y = { v: 1999 }, el = document.querySelector('#year'), show = () => { el.textContent = Math.round(y.v); }; show();
        tl.to(y, { v: 1900, duration: ${(end - 1).toFixed(2)}, ease: 'power1.in', onUpdate: show }, .4);`,
    };
  },
};
