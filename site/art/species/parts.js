// What many species share: a glossy body, thin fins, limbs, tails and faces. Built on the engine's kit.
export const parts = kit => {
  const { p, l, e, c, g, tr, bi, flip, skin, field, glimmer, fin, tail, body, I, F, D, K, N, A, M, C, B, a, V, moving, sway, swim, limb, trim, ribbon, eye, pair, lip, mark, detail, sigil, spark, light, star, id, round, rep, mood, row, swing, through, whole, taper, membrane, arc, box } = kit;

  /** The body: its colors follow its size. shine: [x, y, w, h, angle] of the highlight, or false. */
  const flesh = (points, { part = 'mantle', shine, k = 1 } = {}) => {
    const b = box(points), [x, y, w, h, q] = shine || [b.x0 + b.w * .3, b.y0 + b.h * .24, b.w * .17, b.h * .075, -24];
    return field(through(points), round(b.x), round(b.y), b.w / 250 * k, b.h / 250 * k, part) + (shine === false ? '' : inside(glimmer(round(x), round(y), round(w), round(h), q), part));
  };
  /** Only shows inside a body that was drawn before. */
  const inside = (b, part = 'mantle') => g(b, '', 1, ' clip-path="url(#' + id(part) + ')"');
  const fins = (from, to, tips, { dip, fill = fin, w = 1.5, rays = .5 } = {}) => { const m = membrane(from, to, tips, dip); return skin(m.edge, fill, w) + (rays ? l(m.rays, I, 1, rays) : ''); };
  const swayed = (b, x, y, deg = 2.4, s = 5.2, lag = 0) => moving(b, sway(x, y, deg, s, lag));

  /** A limb that swings from its first point. j: which of the eight lights sits on it. */
  const arm = (points, from, to, { j, deg = 2.2, belly, steps, fill = tail, plain } = {}) => {
    const t = taper(points, from, to, { belly, steps }), piece = j === undefined ? skin(t.outline, fill, 1.4) + (plain ? '' : trim(t.middle)) : ribbon(t.outline, t.middle, j);
    return j === undefined ? swayed(piece, round(points[0][0]), round(points[0][1]), deg, 5 + points.length * .3, (points[0][0] % 7) / 2) : limb(piece, j, round(points[0][0]), round(points[0][1]), deg);
  };
  /** The same limbs on both sides. Only the left ones are given, the outermost first. */
  const arms = (list, from, to, more = {}) => {
    const n = list.length, side = right => list.map((points, i) => {
      const [w0, w1] = [from, to].map(w => Array.isArray(w) ? w[i] : w), t = taper(points, w0, w1, more), at = Math.round(i * 3 / Math.max(n - 1, 1)), j = right ? 7 - at : at;
      return limb(ribbon(t.outline, t.middle, j), j, round(points[0][0]), round(points[0][1]), more.deg || 2.2, right);
    }).join('');
    return side(false) + flip(side(true));
  };
  /** Where eight lights go on such limbs: at a given share of their length. */
  const onArms = (list, share = [.62, .5, .7, .55]) => { const n = list.length, left = [0, 1, 2, 3].map(i => taper(list[Math.round(i * (n - 1) / 3)], 4, 2).spot(share[i]).map(round)); return [...left, ...left.map(([x, y]) => [512 - x, y]).reverse()]; };
  /** Eight spots along an outline, a little inside it. */
  const around = (points, inset = .1) => { const b = box(points), t = taper([...points, points[0]], 2, 2); return rep8(i => { const [x, y] = t.spot((i + .5) / 8); return [round(x + (b.x - x) * inset), round(y + (b.y - y) * inset)]; }); };
  const rep8 = make => Array.from({ length: 8 }, (_, i) => make(i));

  const cheek = (x, y, w = 13) => mood === 'Angry' || !a ? '' : spark(e(x, y, w, round(w * .55), kit.sk.cheek, N, 0, .27));
  /** A face seen from the side: one eye, one cheek, half a mouth. */
  const profile = ([x, y, r, tilt = 0, kind = 'round'], [mx, my, mk = .9, mq = 8] = []) => cheek(x + round(r * .5), y + round(r * 1.65), round(r * .6)) + eye(x, y, r, 1, kind, tilt) + (mx ? lip(mx, my, mk, mq) : '');
  const face = (x, y, sep, r, [mx, my, mk = 1] = [], { kind = 'round', tilt = 0 } = {}) => pair(x, y, sep, r, kind, tilt) + (mx ? lip(mx, my, mk) : '');

  const TAILS = {
    fork: [[84, -88], [62, -34], [54, 0], [62, 34], [84, 88]], fan: [[70, -62], [92, -34], [98, 0], [92, 34], [70, 62]], moon: [[62, -118], [38, -44], [30, 0], [38, 44], [62, 118]],
    round: [[56, -44], [80, -26], [88, 0], [80, 26], [56, 44]], point: [[60, -26], [104, -12], [138, 0], [104, 12], [60, 26]], veil: [[104, -92], [112, -40], [92, 0], [112, 40], [104, 92]],
  };
  /** A tail that points right. */
  const tailfin = (kind, x, y, k = 1, q = 0, stalk = 16) => tr(x, y, swayed(fins([-10, -stalk / k], [-10, stalk / k], TAILS[kind], { fill: tail, dip: kind === 'moon' ? .02 : .1 }), 0, 0, 5, 3.4), q, k);

  /** A whole fish from the side, its head to the left. */
  const swimmer = ({ hull, tail: t, back = '', over = '', front = '', eye: look, mouth, crown, mark: m, detail: d, line, points, shine, inset }) => ({
    plate: back + (t ? tailfin(...t) : '') + (crown ? sigil(...crown) : '') + flesh(hull, { shine }) + (over && inside(over)) + (line ? trim(line, B) : '') + (m ? mark(...m) : '') + front + profile(look, mouth) + (d ? detail(...d) : ''),
    points: points || around(hull, inset),
  });
  const bones = (x, y, n, dx, dy, h) => l(rep(n, i => 'M' + (x + dx * i) + ' ' + (y + dy * i) + 'q' + round(h * .3) + ' ' + round(h / 2) + ' 0 ' + h), K, 3.4, .55);

  return { flesh, inside, fins, swayed, arm, arms, onArms, around, rep8, cheek, profile, face, tailfin, swimmer, gills: bones };
};
