// Gera os ícones PNG do PWA sem dependências externas (apenas node:zlib).
// Uso: npm run icons
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const OUT_DIR = new URL('../public/icons/', import.meta.url)
const BG = [0x1e, 0x5e, 0x55]
const FG = [0xf7, 0xf3, 0xec]
const SAMPLES = 4

// Três barras crescentes e um ponto: o "ritmo" de pequenos passos.
// Coordenadas em uma grade de 0 a 1.
function shapes(scale) {
  const c = (v) => 0.5 + (v - 0.5) * scale
  const s = (v) => v * scale
  const bar = (x, top) => ({ type: 'rect', x0: c(x), x1: c(x + 0.12), y0: c(top), y1: c(0.8), r: s(0.06) })
  return [
    bar(0.22, 0.58),
    bar(0.44, 0.46),
    bar(0.66, 0.34),
    { type: 'circle', cx: c(0.72), cy: c(0.22), r: s(0.06) },
  ]
}

function inRoundedRect(x, y, { x0, x1, y0, y1, r }) {
  const cx = Math.min(Math.max(x, x0 + r), x1 - r)
  const cy = Math.min(Math.max(y, y0 + r), y1 - r)
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= x0 && x <= x1 && y >= y0 && y <= y1
}

function inShape(x, y, shape) {
  if (shape.type === 'circle') return (x - shape.cx) ** 2 + (y - shape.cy) ** 2 <= shape.r ** 2
  return inRoundedRect(x, y, shape)
}

function render(size, { maskable }) {
  const fg = shapes(maskable ? 0.72 : 0.9)
  const bgShape = maskable
    ? { x0: 0, x1: 1, y0: 0, y1: 1, r: 0 }
    : { x0: 0, x1: 1, y0: 0, y1: 1, r: 0.22 }
  const rgba = Buffer.alloc(size * size * 4)

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let bgHits = 0
      let fgHits = 0
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = (px + (sx + 0.5) / SAMPLES) / size
          const y = (py + (sy + 0.5) / SAMPLES) / size
          if (!inRoundedRect(x, y, bgShape)) continue
          bgHits++
          if (fg.some((shape) => inShape(x, y, shape))) fgHits++
        }
      }
      const total = SAMPLES * SAMPLES
      const i = (py * size + px) * 4
      const t = bgHits ? fgHits / bgHits : 0
      for (let ch = 0; ch < 3; ch++) rgba[i + ch] = Math.round(BG[ch] * (1 - t) + FG[ch] * t)
      rgba[i + 3] = Math.round((bgHits / total) * 255)
    }
  }
  return encodePng(size, rgba)
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buf) {
  let c = 0xffffffff
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(size, rgba) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // profundidade de bits
  header[9] = 6 // RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(OUT_DIR, { recursive: true })
const targets = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, true],
]
for (const [name, size, maskable] of targets) {
  writeFileSync(new URL(name, OUT_DIR), render(size, { maskable }))
  console.log(`public/icons/${name}`)
}
