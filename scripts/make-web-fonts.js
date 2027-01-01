/**
 * Makes the small web fonts in src/web/fonts: node scripts/make-web-fonts.js
 *
 * The app's font is about 3 MB per weight, nearly all of it Japanese. This
 * keeps the same letters for everything else, packed as woff2. Run it again
 * only when the font package or the kept characters change.
 */
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const PACKAGE = path.join(__dirname, '../node_modules/@expo-google-fonts/m-plus-rounded-1c')
const OUTPUT = path.join(__dirname, '../src/web/fonts')
const WEIGHTS = ['100Thin', '300Light', '400Regular', '500Medium', '700Bold', '800ExtraBold', '900Black']

// → Latin, punctuation, currency and symbols; src/web/fonts.ts sends the rest to the full font
const isKept = (char) => char < 0x0370 || (char >= 0x1e00 && char < 0x1f00) || (char >= 0x2000 && char < 0x2e80)

const KEPT_TABLES = ['GDEF', 'GPOS', 'GSUB', 'OS/2', 'cmap', 'cvt ', 'fpgm', 'gasp', 'glyf', 'loca', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'post', 'prep']
/** Table numbers from the woff2 format. */
const WOFF2_TAGS = { cmap: 0, head: 1, hhea: 2, hmtx: 3, maxp: 4, name: 5, 'OS/2': 6, post: 7, 'cvt ': 8, fpgm: 9, glyf: 10, loca: 11, prep: 12, gasp: 17, GDEF: 26, GPOS: 27, GSUB: 28 }

function readTables(font) {
  const tables = {}
  for (let i = 0; i < font.readUInt16BE(4); i++) {
    const entry = 12 + i * 16
    const start = font.readUInt32BE(entry + 8)
    const tag = font.toString('latin1', entry, entry + 4)
    tables[tag] = Buffer.from(font.subarray(start, start + font.readUInt32BE(entry + 12)))
  }
  return tables
}

/** Character → glyph, for the kept characters. */
function readChars(cmap) {
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const table = cmap.readUInt32BE(8 + i * 8)
    if (cmap.readUInt16BE(table) !== 12) continue
    const chars = new Map()
    for (let g = 0; g < cmap.readUInt32BE(table + 12); g++) {
      const group = table + 16 + g * 12
      const first = cmap.readUInt32BE(group)
      for (let char = first; char <= cmap.readUInt32BE(group + 4); char++) {
        if (isKept(char)) chars.set(char, cmap.readUInt32BE(group + 8) + char - first)
      }
    }
    return chars
  }
  throw new Error('No full character table in the font')
}

function readCoverage(t, at) {
  const count = t.readUInt16BE(at + 2)
  if (t.readUInt16BE(at) === 1) return Array.from({ length: count }, (_, i) => t.readUInt16BE(at + 4 + i * 2))
  const glyphs = []
  for (let i = 0; i < count; i++) {
    for (let g = t.readUInt16BE(at + 4 + i * 6); g <= t.readUInt16BE(at + 6 + i * 6); g++) glyphs.push(g)
  }
  return glyphs
}

/** Glyphs that replace kept ones: ligatures and letters with accents. */
function addSubstitutes(t, glyphs) {
  const lookups = t.readUInt16BE(8)
  for (let l = 0; l < t.readUInt16BE(lookups); l++) {
    const lookup = lookups + t.readUInt16BE(lookups + 2 + l * 2)
    for (let s = 0; s < t.readUInt16BE(lookup + 4); s++) {
      let type = t.readUInt16BE(lookup)
      let sub = lookup + t.readUInt16BE(lookup + 6 + s * 2)
      if (type === 7) {
        type = t.readUInt16BE(sub + 2)
        sub += t.readUInt32BE(sub + 4)
      }
      // → contextual rules only point to the other lookups
      if (type > 4) continue
      const format = t.readUInt16BE(sub)
      readCoverage(t, sub + t.readUInt16BE(sub + 2)).forEach((glyph, i) => {
        if (!glyphs.has(glyph)) return
        if (type === 1) {
          glyphs.add(format === 1 ? (glyph + t.readInt16BE(sub + 4)) & 0xffff : t.readUInt16BE(sub + 6 + i * 2))
          return
        }
        const set = sub + t.readUInt16BE(sub + 6 + i * 2)
        for (let n = 0; n < t.readUInt16BE(set); n++) {
          const item = t.readUInt16BE(set + 2 + n * 2)
          glyphs.add(type === 4 ? t.readUInt16BE(set + item) : item)
        }
      })
    }
  }
}

/** Parts of letters built from others, such as é. */
function addParts(glyf, offsets, glyphs) {
  for (const glyph of glyphs) {
    let at = offsets[glyph]
    if (at === offsets[glyph + 1] || glyf.readInt16BE(at) >= 0) continue
    at += 10
    for (let flags = 0x20; flags & 0x20; ) {
      flags = glyf.readUInt16BE(at)
      glyphs.add(glyf.readUInt16BE(at + 2))
      at += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : flags & 0x40 ? 4 : flags & 0x80 ? 8 : 0)
    }
  }
}

function writeChars(chars) {
  const runs = []
  for (const [char, glyph] of [...chars].sort((a, b) => a[0] - b[0])) {
    const run = runs.at(-1)
    if (run && char === run.last + 1 && glyph === run.glyph + char - run.first) run.last = char
    else runs.push({ first: char, last: char, glyph })
  }
  const segments = [...runs, { first: 0xffff, last: 0xffff, glyph: 0 }]
  const count = segments.length
  const power = Math.floor(Math.log2(count))
  const u16 = (...values) => Buffer.from(values.flatMap((v) => [(v >> 8) & 255, v & 255]))
  const small = Buffer.concat([
    u16(4, 16 + count * 8, 0, count * 2, 2 ** power * 2, power, count * 2 - 2 ** power * 2),
    u16(...segments.map((s) => s.last), 0),
    u16(...segments.map((s) => s.first)),
    u16(...segments.map((s) => (s.glyph - s.first) & 0xffff)),
    u16(...segments.map(() => 0)),
  ])
  // → one table, listed for both Unicode platforms
  return Buffer.concat([u16(0, 2, 0, 3, 0, 20, 3, 1, 0, 20), small])
}

function keepGlyphs(tables) {
  const chars = readChars(tables.cmap)
  const count = tables.maxp.readUInt16BE(4)
  const offsets = Array.from({ length: count + 1 }, (_, i) =>
    tables.head.readInt16BE(50) ? tables.loca.readUInt32BE(i * 4) : tables.loca.readUInt16BE(i * 2) * 2
  )
  const glyphs = new Set([0, ...chars.values()])
  for (let size = 0; size !== glyphs.size; ) {
    size = glyphs.size
    addSubstitutes(tables.GSUB, glyphs)
    addParts(tables.glyf, offsets, glyphs)
  }

  // → glyph numbers stay; the others become empty, so every other table stays right
  const widths = tables.hhea.readUInt16BE(34)
  const shapes = []
  const loca = Buffer.alloc((count + 1) * 4)
  let size = 0
  for (let glyph = 0; glyph < count; glyph++) {
    loca.writeUInt32BE(size, glyph * 4)
    if (glyphs.has(glyph)) {
      const shape = tables.glyf.subarray(offsets[glyph], offsets[glyph + 1])
      shapes.push(shape)
      size += shape.length
    } else if (glyph < widths - 1) {
      tables.hmtx.writeUInt32BE(0, glyph * 4)
    }
  }
  loca.writeUInt32BE(size, count * 4)
  tables.head.writeInt16BE(1, 50)

  // → version 3: without the glyph names
  const post = Buffer.from(tables.post.subarray(0, 32))
  post.writeUInt32BE(0x00030000, 0)
  return { ...tables, cmap: writeChars(chars), glyf: Buffer.concat(shapes), loca, post }
}

function base128(value) {
  const bytes = [value & 127]
  for (let rest = value >>> 7; rest; rest >>>= 7) bytes.unshift((rest & 127) | 128)
  return Buffer.from(bytes)
}

function toWoff2(tables) {
  const tags = KEPT_TABLES.filter((tag) => tables[tag])
  const directory = Buffer.concat(
    tags.flatMap((tag) => [
      // → glyf and loca: 3 means stored as they are
      Buffer.from([WOFF2_TAGS[tag] | (tag === 'glyf' || tag === 'loca' ? 0xc0 : 0)]),
      base128(tables[tag].length),
    ])
  )
  const data = Buffer.concat(tags.map((tag) => tables[tag]))
  const packed = zlib.brotliCompressSync(data, {
    params: {
      [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_FONT,
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
      [zlib.constants.BROTLI_PARAM_SIZE_HINT]: data.length,
    },
  })
  const length = Math.ceil((48 + directory.length + packed.length) / 4) * 4
  const header = Buffer.alloc(48)
  header.write('wOF2', 'latin1')
  header.writeUInt32BE(0x00010000, 4)
  header.writeUInt32BE(length, 8)
  header.writeUInt16BE(tags.length, 12)
  header.writeUInt32BE(tags.reduce((sum, tag) => sum + Math.ceil(tables[tag].length / 4) * 4, 12 + tags.length * 16), 16)
  header.writeUInt32BE(packed.length, 20)
  header.writeUInt16BE(1, 24)
  return Buffer.concat([header, directory, packed], length)
}

fs.mkdirSync(OUTPUT, { recursive: true })
for (const weight of WEIGHTS) {
  const font = fs.readFileSync(path.join(PACKAGE, weight, `MPLUSRounded1c_${weight}.ttf`))
  const small = toWoff2(keepGlyphs(readTables(font)))
  fs.writeFileSync(path.join(OUTPUT, `${weight}.woff2`), small)
  console.log(`${weight}: ${Math.round(font.length / 1024)} KB → ${Math.round(small.length / 1024)} KB`)
}
