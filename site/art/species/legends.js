// Nobody has ever brought one up.
import { parts } from './parts.js';

export const legends = kit => {
  const { p, l, e, c, g, tr, bi, flip, skin, fin, tail, body, gloss, I, F, D, K, N, A, M, C, B, a, V, animated, moving, sway, swim, loop, fade, light, dots, trim, mark, detail, sigil, round, rep, star, soft, spark, glimmer, water, field, through, whole, arc, taper, coil, eye, lip, pair, pi } = kit;
  const { flesh, inside, fins, swayed, arm, cheek, face, rep8 } = parts(kit);

  return {
    'Umibozu': () => {
      const dome = whole([[256, 44], [160, 62], [100, 156], [82, 290], [48, 420], [20, 540], [256, 560]]), wave = (y, h, f, o, lag) => moving(p('M-40 ' + y + 'Q24 ' + (y - h) + ' 88 ' + y + 'T216 ' + y + 'T344 ' + y + 'T472 ' + y + 'T600 ' + y + 'V560H-40Z', f, I, 2, o), swim(18, 3, 6, lag));
      return {
        plate: light(256, 230, 250) + flesh(dome, { shine: [172, 124, 48, 20, -44] }) + inside(p('M0 0H512V560H0Z', K, N, 0, V ? 0 : .74) + bi(l('M110 170Q92 300 60 420', I, 8, .16))) + l(through(dome), I, 2.4) + trim('M104 338Q256 384 408 338', B) + sigil(256, 54, 1.1) + mark(256, 118, .9) + bi(light(196, 216, 96) + c(196, 216, 45, '#fffdf0', F, 2.4)) + pair(256, 216, 60, 27, 'round') + lip(256, 296, 1.3)
          + wave(396, 26, M, .96, 0) + moving(tr(396, 372, p('M-44 2H44L30 24H-32Z', gloss, F, 2) + l('M0 2V-64', F, 3) + p('M4 -62L36 -8H4Z', F, K, 1.4) + p('M-4 -54L-28 -8H-4Z', F, K, 1.4, .85) + light(0, -2, 26)), loop('rotate', '-5 396 392;6 396 392;-5 396 392', 4.4)) + wave(430, 22, D, .96, 2) + wave(468, 16, M, .9, 1) + detail(150, 460, 1.3),
        points: [[196, 172], [316, 172], [104, 180], [80, 330], [432, 330], [408, 180], [60, 402], [396, 312]],
      };
    },
    'Ghost Whale': () => {
      const spine = taper([[196, 176], [300, 166], [392, 206], [452, 270], [486, 350]], 24, 8), bone = V ? '#d9f3ff' : F;
      return {
        plate: g(field(through([[10, 260], [40, 160], [150, 106], [290, 110], [400, 170], [480, 300], [500, 380], [420, 330], [330, 372], [200, 400], [80, 370]]), 250, 246, 1.94, 1.1), '', .36) + rep(12, i => { const s = .02 + i / 12 * .94, [x, y] = spine.spot(s), k = 1 - s * .6; return tr(round(x), round(y), p('M-11 -9Q0 -4 11 -9L9 10Q0 6 -9 10Z', bone, K, 1.8) + p('M-3 -8L2 ' + round(-30 * k) + 'L5 -8Z', bone, K, 1.4), round(s * 58), k.toFixed(2)); }) + rep(8, i => { const [x, y] = spine.spot(.06 + i * .082), h = 170 - Math.abs(i - 2.4) * 17; return swayed(l('M' + round(x) + ' ' + round(y + 8) + 'C' + round(x + 44) + ' ' + round(y + h * .36) + ' ' + round(x + 34) + ' ' + round(y + h * .8) + ' ' + round(x - 18) + ' ' + round(y + h), K, 13, .7) + l('M' + round(x) + ' ' + round(y + 8) + 'C' + round(x + 44) + ' ' + round(y + h * .36) + ' ' + round(x + 34) + ' ' + round(y + h * .8) + ' ' + round(x - 18) + ' ' + round(y + h), bone, 8), round(x), round(y), 1.4, 5, i * .3); })
          + tr(486, 352, swayed(p('M-8 0C16 -22 44 -40 74 -30C62 -8 40 8 18 14C34 34 40 60 26 84C4 70 -8 40 -10 10Z', bone, K, 2) + l('M4 0Q34 -22 62 -24M4 14Q22 40 24 68', D, 2, .5), 0, 0, 7, 3)) + tr(214, 330, swayed(rep(4, i => l('M0 0Q' + (-20 + i * 14) + ' 40 ' + (-34 + i * 24) + ' ' + (86 - Math.abs(i - 1) * 8), K, 11, .7) + l('M0 0Q' + (-20 + i * 14) + ' 40 ' + (-34 + i * 24) + ' ' + (86 - Math.abs(i - 1) * 8), bone, 6.4) + c(-10 + i * 8, 34, 5, bone, K, 1.4) + c(-22 + i * 16, 60, 4.4, bone, K, 1.4)), 0, 0, 7, 3.2))
          + p('M26 306C80 356 164 366 224 326L214 302C160 328 90 318 44 282Z', bone, K, 2.4) + p('M4 262C20 172 90 110 172 116C224 120 250 160 244 210C240 250 214 268 180 268C130 276 70 286 24 290Z', bone, K, 2.6) + p('M20 262C60 250 110 246 150 252M40 214Q80 176 130 160', N, D, 4, .4) + e(158, 206, 43, 40, K, D, 2) + e(68, 232, 13, 8, K, N, 0, .8, -20) + bi('') + light(158, 206, 90) + eye(158, 206, 27, 1, 'round') + rep(9, i => p('M' + (40 + i * 17) + ' ' + round(288 - i * 2) + 'l5 14l6 -15Z', bone, K, 1.2)) + sigil(160, 120, .95, -2) + mark(104, 160, .7, -24) + lip(92, 320, 1.1, 8) + detail(300, 210, 1.2, 10) + moving(rep(5, i => light(120 + i * 80, 420 - i % 2 * 30, 22) + c(120 + i * 80, 420 - i % 2 * 30, 4, A)), swim(0, -14, 5)),
        points: [[120, 414], [200, 384], [280, 414], [360, 384], [440, 414], [250, 150], [370, 180], [520, 330]],
      };
    },
    'Charybdis': () => {
      const ring = (k, f, w, o, lag, s) => moving(l(through(coil(0, 0, 250 * k, 96 * k, 1.5, s, 34).map(([x, y]) => [256 + x, 268 + y * .82]), false), f, w, o), loop('rotate', '0 256 268;360 256 268', 26 - lag * 4, 0, ''));
      const tooth = (q, r, h, w) => { const x = 256 + r * Math.cos(q * pi / 180), y = 268 + r * .84 * Math.sin(q * pi / 180); return tr(round(x), round(y), p('M-' + w + ' -4Q-3 ' + round(h * .5) + ' 0 ' + h + 'Q3 ' + round(h * .5) + ' ' + w + ' -4Z', F, K, 1.8), round(q + 90)); };
      const wall = arc(256, 268, 248, 214, 0, 360, 25).slice(0, -1).map(([x, y], i) => [x + (i % 2 ? 8 : -8), y + (i % 3 ? 5 : -6)]);
      return {
        plate: flesh(wall, { shine: false }) + inside(rep(4, i => ring(1 - i * .02, i % 2 ? F : D, i % 2 ? 7 : 17, i % 2 ? .5 : .4, i, i * 90))) + e(256, 268, 172, 146, K, I, 3) + moving(rep(24, i => tooth(i * 15, 172, 48, 16)), loop('rotate', '0 256 268;-360 256 268', 40, 0, '')) + e(256, 268, 122, 104, D, N, 0, .7) + moving(rep(18, i => tooth(i * 20 + 7, 122, 30, 11)), loop('rotate', '0 256 268;360 256 268', 34, 0, '')) + light(256, 268, 130) + flesh(whole([[256, 196], [206, 208], [176, 250], [182, 300], [216, 336], [256, 344]]), { part: 'eye', shine: [214, 230, 24, 10, -36] }) + sigil(256, 202, .7) + pair(256, 256, 34, 25, 'kraken', 4) + lip(256, 308, 1) + mark(256, 222, .45) + detail(256, 330, .5),
        points: rep8(i => [round(256 + 214 * Math.cos((-112 + i * 45) * pi / 180)), round(268 + 182 * Math.sin((-112 + i * 45) * pi / 180))]),
      };
    },
  };
};
