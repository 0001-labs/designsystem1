import { brotliDecompressSync, brotliCompressSync, constants } from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";
const fonts = new URL("../../ds1/1-root/fonts/", import.meta.url);
const input = new URL("Iosevka-Regular.woff2", fonts),
  output = new URL("Iosevka-Regular-latin.woff2", fonts);
const rangeText =
  "20-FF,131,152-153,2BB-2C6,2DA-2DC,2000-20AC,2122,2190-21EA,2212,2248,2260-2265,2303-23CE,2500-257F";
const featureText = "calt,ccmp,locl,ss05";
const KNOWN =
  "cmap head hhea hmtx maxp name OS/2 post cvt~ fpgm glyf loca prep CFF~ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG~ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill"
    .split(" ")
    .map((t) => t.replace("~", " "));
function read(file) {
  const b = readFileSync(file);
  let p = 48;
  const n = b.readUInt16BE(12);
  const list = [];
  const base128 = () => {
    let v = 0;
    for (;;) {
      const c = b[p++];
      v = v * 128 + (c & 127);
      if (!(c & 128)) return v;
    }
  };
  for (let i = 0; i < n; i++) {
    const f = b[p++];
    let tag = KNOWN[f & 63];
    if ((f & 63) === 63) {
      tag = b.toString("latin1", p, p + 4);
      p += 4;
    }
    const version = f >> 6;
    const length = base128();
    const special = tag === "glyf" || tag === "loca";
    const transformed = special ? version === 0 : version !== 0;
    const stored = transformed ? base128() : length;
    list.push({ tag, version, length, stored, transformed });
  }
  const raw = brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20)));
  let o = 0;
  const tables = {};
  for (const t of list) {
    t.data = Buffer.from(raw.subarray(o, o + t.stored));
    o += t.stored;
    tables[t.tag] = t;
  }
  return { list, tables, flavor: b.readUInt32BE(4) };
}
const splitGlyf = (d) => {
  const names = ["contour", "points", "flag", "glyph", "composite", "bbox", "instruction"];
  let o = 36;
  const s = {};
  names.forEach((k, i) => {
    const l = d.readUInt32BE(8 + i * 4);
    s[k] = d.subarray(o, o + l);
    o += l;
  });
  const n = d.readUInt16BE(4);
  s.overlap = d.readUInt16BE(2) & 1 ? d.subarray(o, o + ((n + 7) >> 3)) : null;
  return { options: d.readUInt16BE(2), count: d.readUInt16BE(4), format: d.readUInt16BE(6), s };
};
function glyphs(d) {
  const { count, s, options, format } = splitGlyf(d);
  const bm = ((count + 31) >> 5) * 4;
  const bitmap = s.bbox.subarray(0, bm);
  let bp = bm,
    pp = 0,
    fp = 0,
    gp = 0,
    cp = 0,
    ip = 0;
  const out = [];
  const u255 = (b, p) => {
    const c = b[p];
    if (c === 253) return [b.readUInt16BE(p + 1), 3];
    if (c === 255) return [b[p + 1] + 253, 2];
    if (c === 254) return [b[p + 1] + 506, 2];
    return [c, 1];
  };
  const none = Buffer.alloc(0);
  for (let g = 0; g < count; g++) {
    const nc = s.contour.readInt16BE(g * 2);
    const e = {
      nc,
      points: none,
      flag: none,
      glyph: none,
      composite: none,
      instruction: none,
      bbox: null,
      parts: [],
      size: 0,
    };
    if (nc > 0) {
      const start = pp;
      let total = 0;
      for (let c = 0; c < nc; c++) {
        const [v, l] = u255(s.points, pp);
        pp += l;
        total += v;
      }
      e.points = s.points.subarray(start, pp);
      e.flag = s.flag.subarray(fp, fp + total);
      fp += total;
      let l = 0;
      for (const f of e.flag) {
        const k = f & 127;
        l += k < 84 ? 1 : k < 120 ? 2 : k < 124 ? 3 : 4;
      }
      const [il, ll] = u255(s.glyph, gp + l);
      e.glyph = s.glyph.subarray(gp, gp + l + ll);
      gp += l + ll;
      e.instruction = s.instruction.subarray(ip, ip + il);
      ip += il;
      e.size = 12 + nc * 2 + il + total * 5;
    } else if (nc === -1) {
      const start = cp;
      let flags,
        has = false;
      do {
        flags = s.composite.readUInt16BE(cp);
        e.parts.push(s.composite.readUInt16BE(cp + 2));
        cp += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 64 ? 4 : flags & 128 ? 8 : 0);
        has ||= !!(flags & 256);
      } while (flags & 32);
      e.composite = s.composite.subarray(start, cp);
      let il = 0;
      if (has) {
        const r = u255(s.glyph, gp);
        il = r[0];
        e.glyph = s.glyph.subarray(gp, gp + r[1]);
        gp += r[1];
        e.instruction = s.instruction.subarray(ip, ip + il);
        ip += il;
      }
      e.size = 12 + e.composite.length + 2 + il;
    }
    if (bitmap[g >> 3] & (128 >> (g & 7))) {
      e.bbox = s.bbox.subarray(bp, bp + 8);
      bp += 8;
    }
    out.push(e);
  }
  const ends = [
    [pp, s.points.length],
    [fp, s.flag.length],
    [gp, s.glyph.length],
    [cp, s.composite.length],
    [bp, s.bbox.length],
    [ip, s.instruction.length],
  ];
  if (ends.some(([a, b]) => a !== b))
    throw Error("streams do not end together " + JSON.stringify(ends));
  return { list: out, format, options, overlap: s.overlap };
}
function readCmap(c) {
  const m = new Map();
  const n = c.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const o = c.readUInt32BE(8 + i * 8),
      f = c.readUInt16BE(o);
    if (f === 12) {
      const k = c.readUInt32BE(o + 12);
      for (let j = 0; j < k; j++) {
        const a = c.readUInt32BE(o + 16 + j * 12),
          z = c.readUInt32BE(o + 20 + j * 12),
          g = c.readUInt32BE(o + 24 + j * 12);
        for (let x = a; x <= z; x++) m.set(x, g + x - a);
      }
    } else if (f === 4) {
      const sc = c.readUInt16BE(o + 6) / 2;
      for (let j = 0; j < sc; j++) {
        const end = c.readUInt16BE(o + 14 + j * 2),
          st = c.readUInt16BE(o + 16 + sc * 2 + j * 2),
          de = c.readUInt16BE(o + 16 + sc * 4 + j * 2),
          rp = o + 16 + sc * 6 + j * 2,
          ro = c.readUInt16BE(rp);
        for (let x = st; x <= end && x < 65535; x++) {
          let g = ro ? c.readUInt16BE(rp + ro + (x - st) * 2) : x;
          if (ro && !g) continue;
          g = (g + de) & 65535;
          if (g) m.set(x, g);
        }
      }
    } else if (f !== 14) throw Error("cmap " + f);
  }
  return m;
}
function gsub(t) {
  const u = (o) => t.readUInt16BE(o);
  const fl = u(6),
    ll = u(8);
  const features = [];
  for (let i = 0; i < u(fl); i++) {
    const o = fl + u(fl + 6 + i * 6);
    const look = [];
    for (let j = 0; j < u(o + 2); j++) look.push(u(o + 4 + j * 2));
    features.push({ tag: t.toString("latin1", fl + 2 + i * 6, fl + 6 + i * 6), o, look });
  }
  const cov = (o) => {
    const r = [];
    if (u(o) === 1) for (let i = 0; i < u(o + 2); i++) r.push(u(o + 4 + i * 2));
    else
      for (let i = 0; i < u(o + 2); i++)
        for (let g = u(o + 4 + i * 6); g <= u(o + 6 + i * 6); g++) r.push(g);
    return r;
  };
  const lookups = [];
  for (let i = 0; i < u(ll); i++) {
    const o = ll + u(ll + 2 + i * 2);
    const type = u(o);
    const subs = [];
    for (let j = 0; j < u(o + 4); j++) {
      let s = o + u(o + 6 + j * 2);
      let y = type;
      if (type === 7) {
        y = u(s + 2);
        s += t.readUInt32BE(s + 4);
      }
      subs.push([y, s]);
    }
    lookups.push({ o, type, subs, count: u(o + 4) });
  }
  const apply = (li, set, seen) => {
    let grew = false;
    const add = (g) => {
      if (!set.has(g)) {
        set.add(g);
        grew = true;
      }
    };
    if (seen.has(li)) return false;
    seen.add(li);
    const nested = (o, n) => {
      for (let i = 0; i < n; i++) if (apply(u(o + i * 4 + 2), set, seen)) grew = true;
    };
    for (const [y, s] of lookups[li].subs) {
      const f = u(s);
      if (y === 1) {
        cov(s + u(s + 2)).forEach((g, i) => {
          if (set.has(g)) add(f === 1 ? (g + t.readInt16BE(s + 4)) & 65535 : u(s + 6 + i * 2));
        });
      } else if (y === 2 || y === 3) {
        cov(s + u(s + 2)).forEach((g, i) => {
          if (!set.has(g)) return;
          const q = s + u(s + 6 + i * 2);
          for (let k = 0; k < u(q); k++) add(u(q + 2 + k * 2));
        });
      } else if (y === 4) {
        cov(s + u(s + 2)).forEach((g, i) => {
          if (!set.has(g)) return;
          const q = s + u(s + 6 + i * 2);
          for (let k = 0; k < u(q); k++) {
            const l = q + u(q + 2 + k * 2),
              n = u(l + 2);
            let ok = true;
            for (let z = 0; z < n - 1; z++) if (!set.has(u(l + 4 + z * 2))) ok = false;
            if (ok) add(u(l));
          }
        });
      } else if (y === 6 && f === 3) {
        let p = s + 2;
        const groups = [];
        for (let k = 0; k < 3; k++) {
          const n = u(p);
          p += 2;
          for (let z = 0; z < n; z++) {
            groups.push(cov(s + u(p)));
            p += 2;
          }
        }
        if (groups.every((q) => q.some((g) => set.has(g)))) nested(p + 2, u(p));
      } else if (y === 6) {
        if (!cov(s + u(s + 2)).some((g) => set.has(g))) continue;
        const base = f === 1 ? s + 4 : s + 10;
        for (let k = 0; k < u(base); k++) {
          const ro = u(base + 2 + k * 2);
          if (!ro) continue;
          const rs = s + ro;
          for (let z = 0; z < u(rs); z++) {
            let p = rs + u(rs + 2 + z * 2);
            p += 2 + u(p) * 2;
            p += 2 + (u(p) - 1) * 2;
            p += 2 + u(p) * 2;
            nested(p + 2, u(p));
          }
        }
      } else if (y === 8) {
        let p = s + 4;
        p += 2 + u(p) * 2;
        p += 2 + u(p) * 2;
        p += 2;
        cov(s + u(s + 2)).forEach((g, i) => {
          if (set.has(g)) add(u(p + i * 2));
        });
      } else if (y === 5 && f === 3) {
        const n = u(s + 2);
        let ok = true;
        for (let z = 0; z < n; z++)
          if (!cov(s + u(s + 6 + z * 2)).some((g) => set.has(g))) ok = false;
        if (ok) nested(s + 6 + n * 2, u(s + 4));
      } else if (y === 5) {
        if (!cov(s + u(s + 2)).some((g) => set.has(g))) continue;
        const base = f === 1 ? s + 4 : s + 6;
        for (let k = 0; k < u(base); k++) {
          const ro = u(base + 2 + k * 2);
          if (!ro) continue;
          const rs = s + ro;
          for (let z = 0; z < u(rs); z++) {
            const a = rs + u(rs + 2 + z * 2);
            nested(a + 4 + (u(a) - 1) * 2, u(a + 2));
          }
        }
      } else throw Error("lookup " + y + "." + f);
    }
    return grew;
  };
  return { features, lookups, apply, u };
}
function buildCmap(m) {
  const codes = [...m.keys()].filter((c) => c < 65535).sort((a, b) => a - b);
  const seg = [];
  for (const c of codes) {
    const g = m.get(c),
      l = seg.at(-1);
    if (l && l.e === c - 1 && g - c === l.d) l.e = c;
    else seg.push({ s: c, e: c, d: g - c });
  }
  seg.push({ s: 65535, e: 65535, d: 1 });
  const n = seg.length,
    len = 16 + n * 8,
    b = Buffer.alloc(12 + len);
  b.writeUInt16BE(1, 2);
  b.writeUInt16BE(3, 4);
  b.writeUInt16BE(1, 6);
  b.writeUInt32BE(12, 8);
  const o = 12,
    lg = Math.floor(Math.log2(n)),
    sr = 2 * 2 ** lg;
  [4, len, 0, n * 2, sr, lg, n * 2 - sr].forEach((v, i) => b.writeUInt16BE(v, o + i * 2));
  seg.forEach((q, i) => {
    b.writeUInt16BE(q.e, o + 14 + i * 2);
    b.writeUInt16BE(q.s, o + 16 + n * 2 + i * 2);
    b.writeUInt16BE(q.d & 65535, o + 16 + n * 4 + i * 2);
  });
  return b;
}
function write(font, file) {
  const heads = [];
  const base128 = (v) => {
    const a = [v & 127];
    while (v > 127) {
      v = Math.floor(v / 128);
      a.unshift((v & 127) | 128);
    }
    return Buffer.from(a);
  };
  for (const t of font.list) {
    const k = KNOWN.indexOf(t.tag);
    heads.push(Buffer.from([(t.version << 6) | (k < 0 ? 63 : k)]));
    if (k < 0) heads.push(Buffer.from(t.tag, "latin1"));
    heads.push(base128(t.length));
    if (t.transformed) heads.push(base128(t.data.length));
  }
  const raw = Buffer.concat(font.list.map((t) => t.data));
  const z = brotliCompressSync(raw, {
    params: {
      [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT,
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_LGWIN]: 22,
      [constants.BROTLI_PARAM_SIZE_HINT]: raw.length,
    },
  });
  const dir = Buffer.concat(heads);
  const total = 48 + dir.length + z.length,
    pad = (4 - (total % 4)) % 4;
  const h = Buffer.alloc(48);
  h.write("wOF2", 0, "latin1");
  h.writeUInt32BE(font.flavor, 4);
  h.writeUInt32BE(total + pad, 8);
  h.writeUInt16BE(font.list.length, 12);
  h.writeUInt32BE(
    12 + 16 * font.list.length + font.list.reduce((a, t) => a + Math.ceil(t.length / 4) * 4, 0),
    16,
  );
  h.writeUInt32BE(z.length, 20);
  h.writeUInt16BE(1, 24);
  const out = Buffer.concat([h, dir, z, Buffer.alloc(pad)]);
  writeFileSync(file, out);
  return out.length;
}
{
  const font = read(input),
    T = font.tables;
  const cmap = readCmap(T.cmap.data);
  const kept = new Map();
  for (const r of rangeText.split(",")) {
    const [a, z = a] = r.split("-").map((x) => parseInt(x, 16));
    for (let c = a; c <= z; c++) if (cmap.has(c)) kept.set(c, cmap.get(c));
  }
  const d = T.GSUB.data,
    G = gsub(d),
    u = G.u;
  const want = new Set(featureText.split(","));
  const start = new Set(G.features.filter((f) => want.has(f.tag)).flatMap((f) => f.look));
  const set = new Set([0, ...kept.values()]);
  for (;;) {
    let g = false;
    for (const l of start) if (G.apply(l, set, new Set())) g = true;
    if (!g) break;
  }
  const used = new Set();
  {
    const all = new Set(Array.from({ length: 65536 }, (_, i) => i));
    for (const l of start) G.apply(l, all, used);
  }
  const { list, format, options, overlap } = glyphs(T.glyf.data);
  const visit = (g) => {
    for (const c of list[g].parts)
      if (!set.has(c)) {
        set.add(c);
        visit(c);
      }
  };
  for (const g of [...set]) visit(g);
  const bitmap = Buffer.alloc(((list.length + 31) >> 5) * 4);
  const keep = list.map((e, g) => (set.has(g) ? e : null));
  const boxes = [];
  keep.forEach((e, g) => {
    if (e?.bbox) {
      bitmap[g >> 3] |= 128 >> (g & 7);
      boxes.push(e.bbox);
    }
  });
  const contour = Buffer.alloc(list.length * 2);
  keep.forEach((e, g) => {
    if (e) contour.writeInt16BE(e.nc, g * 2);
  });
  const cat = (k) => Buffer.concat(keep.filter(Boolean).map((e) => e[k]));
  const streams = [
    contour,
    cat("points"),
    cat("flag"),
    cat("glyph"),
    cat("composite"),
    Buffer.concat([bitmap, ...boxes]),
    cat("instruction"),
  ];
  const head = Buffer.alloc(36);
  head.writeUInt16BE(options, 2);
  head.writeUInt16BE(list.length, 4);
  head.writeUInt16BE(format, 6);
  streams.forEach((s, i) => head.writeUInt32BE(s.length, 8 + i * 4));
  const over = overlap ? Buffer.from(overlap) : Buffer.alloc(0);
  if (overlap)
    list.forEach((e, g) => {
      if (!set.has(g)) over[g >> 3] &= ~(128 >> (g & 7));
    });
  T.glyf.data = Buffer.concat([head, ...streams, over]);
  T.glyf.length = keep.reduce((a, e) => a + (e ? Math.ceil(e.size / 4) * 4 : 0), 0);
  const longs = T.hhea.data.readUInt16BE(34);
  list.forEach((e, g) => {
    if (!set.has(g))
      T.hmtx.data.writeInt16BE(0, g < longs ? g * 4 + 2 : longs * 4 + (g - longs) * 2);
  });
  T.cmap.data = buildCmap(kept);
  T.cmap.length = T.cmap.data.length;
  const marks = new Uint8Array(d.length);
  const mark = (a, b) => marks.fill(1, a, b);
  const ll = u(8),
    fl = u(6);
  mark(0, Math.min(fl, ll));
  mark(fl, fl + 2 + G.features.length * 6);
  for (const f of G.features) mark(f.o, f.o + 4 + (want.has(f.tag) ? f.look.length * 2 : 0));
  mark(ll, ll + 2 + G.lookups.length * 2);
  const mc = (o) => mark(o, o + 4 + u(o + 2) * (u(o) === 1 ? 2 : 6));
  const md = (o) => mark(o, u(o) === 1 ? o + 6 + u(o + 4) * 2 : o + 4 + u(o + 2) * 6);
  G.lookups.forEach((l, i) => {
    mark(l.o, l.o + 8 + (used.has(i) ? l.count * 2 : 0));
    if (!used.has(i)) return;
    if (l.type === 7)
      for (let j = 0; j < l.count; j++) {
        const s = l.o + u(l.o + 6 + j * 2);
        mark(s, s + 8);
      }
    for (const [y, s] of l.subs) {
      const f = u(s);
      if (y === 1) {
        mc(s + u(s + 2));
        mark(s, f === 1 ? s + 6 : s + 6 + u(s + 4) * 2);
      } else if (y === 2 || y === 3) {
        mc(s + u(s + 2));
        mark(s, s + 6 + u(s + 4) * 2);
        for (let k = 0; k < u(s + 4); k++) {
          const q = s + u(s + 6 + k * 2);
          mark(q, q + 2 + u(q) * 2);
        }
      } else if (y === 4) {
        mc(s + u(s + 2));
        mark(s, s + 6 + u(s + 4) * 2);
        for (let k = 0; k < u(s + 4); k++) {
          const q = s + u(s + 6 + k * 2);
          mark(q, q + 2 + u(q) * 2);
          for (let z = 0; z < u(q); z++) {
            const x = q + u(q + 2 + z * 2);
            mark(x, x + 4 + (u(x + 2) - 1) * 2);
          }
        }
      } else if (y === 6 && f === 3) {
        let p = s + 2;
        for (let k = 0; k < 3; k++) {
          const n = u(p);
          p += 2;
          for (let z = 0; z < n; z++) {
            mc(s + u(p));
            p += 2;
          }
        }
        mark(s, p + 2 + u(p) * 4);
      } else if (y === 8) {
        mc(s + u(s + 2));
        let p = s + 4;
        for (let k = 0; k < 2; k++) {
          const n = u(p);
          p += 2;
          for (let z = 0; z < n; z++) {
            mc(s + u(p));
            p += 2;
          }
        }
        mark(s, p + 2 + u(p) * 2);
      } else if (y === 5 && f === 3) {
        const n = u(s + 2);
        for (let z = 0; z < n; z++) mc(s + u(s + 6 + z * 2));
        mark(s, s + 6 + n * 2 + u(s + 4) * 4);
      } else if (y === 5) {
        mc(s + u(s + 2));
        if (f === 2) md(s + u(s + 4));
        const base = f === 1 ? s + 4 : s + 6;
        mark(s, base + 2 + u(base) * 2);
        for (let k = 0; k < u(base); k++) {
          const ro = u(base + 2 + k * 2);
          if (!ro) continue;
          const rs = s + ro;
          mark(rs, rs + 2 + u(rs) * 2);
          for (let z = 0; z < u(rs); z++) {
            const a = rs + u(rs + 2 + z * 2);
            mark(a, a + 4 + (u(a) - 1) * 2 + u(a + 2) * 4);
          }
        }
      } else if (y !== 6) throw Error("unmarked " + y + "." + f);
      else {
        mc(s + u(s + 2));
        const base = f === 1 ? s + 4 : s + 10;
        if (f === 2) for (const c of [4, 6, 8]) if (u(s + c)) md(s + u(s + c));
        mark(s, base + 2 + u(base) * 2);
        for (let k = 0; k < u(base); k++) {
          const ro = u(base + 2 + k * 2);
          if (!ro) continue;
          const rs = s + ro;
          mark(rs, rs + 2 + u(rs) * 2);
          for (let z = 0; z < u(rs); z++) {
            const a = rs + u(rs + 2 + z * 2);
            let p = a;
            p += 2 + u(p) * 2;
            p += 2 + (u(p) - 1) * 2;
            p += 2 + u(p) * 2;
            mark(a, p + 2 + u(p) * 4);
          }
        }
      }
    }
  });
  const wantedTables = new Set(G.features.filter((f) => want.has(f.tag)).map((f) => f.o)),
    usedTables = new Set([...used].map((i) => G.lookups[i].o));
  for (const f of G.features) if (!wantedTables.has(f.o)) d.writeUInt16BE(0, f.o + 2);
  G.lookups.forEach((l) => {
    if (!usedTables.has(l.o)) d.writeUInt16BE(0, l.o + 4);
  });
  let zeroed = 0;
  for (let i = 0; i < d.length; i++)
    if (!marks[i] && d[i]) {
      d[i] = 0;
      zeroed++;
    }
  const size = write(font, output);
  console.log(
    JSON.stringify({
      codes: kept.size,
      glyphs: set.size,
      of: list.length,
      lookupsKept: used.size,
      lookups: G.lookups.length,
      zeroed,
      size,
    }),
  );
}
