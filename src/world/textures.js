import * as THREE from 'three'

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  draw(ctx, w, h)
  return c
}

export function canvasTexture(w, h, draw, opts = {}) {
  const tex = new THREE.CanvasTexture(makeCanvas(w, h, draw))
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = opts.wrapS || THREE.RepeatWrapping
  tex.wrapT = opts.wrapT || THREE.RepeatWrapping
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1])
  tex.anisotropy = opts.anisotropy ?? 4
  tex.needsUpdate = true
  return tex
}

function seeded(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function noiseSpeckle(ctx, w, h, count, colors, rng, size = 2) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)]
    const s = size * (0.5 + rng())
    ctx.fillRect(rng() * w, rng() * h, s, s)
  }
}

/* ── Floors & ground ─────────────────────────────────────── */

export function woodTexture(repeat = [3, 3], seed = 7) {
  const rng = seeded(seed)
  const tones = ['#7c4c2d', '#734428', '#875432', '#6c3f25', '#8a5a36', '#7e4f2f']
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#73452a'
    ctx.fillRect(0, 0, w, h)
    const plank = 64
    for (let x = 0; x < w; x += plank) {
      const base = tones[Math.floor(rng() * tones.length)]
      ctx.fillStyle = base
      ctx.fillRect(x, 0, plank, h)
      // grain
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = `rgba(${rng() > 0.5 ? '40,22,10' : '210,160,105'},${0.04 + rng() * 0.08})`
        ctx.lineWidth = 1 + rng()
        ctx.beginPath()
        const gx = x + 4 + rng() * (plank - 8)
        ctx.moveTo(gx, 0)
        ctx.bezierCurveTo(gx + rng() * 8 - 4, h * 0.33, gx + rng() * 8 - 4, h * 0.66, gx + rng() * 4 - 2, h)
        ctx.stroke()
      }
      // butt joints
      let y = rng() * 180
      while (y < h) {
        ctx.fillStyle = 'rgba(26,13,6,0.35)'
        ctx.fillRect(x, y, plank, 2)
        y += 160 + rng() * 140
      }
      ctx.fillStyle = 'rgba(20,10,5,0.5)'
      ctx.fillRect(x, 0, 2, h)
      ctx.fillStyle = 'rgba(255,220,170,0.06)'
      ctx.fillRect(x + 2, 0, 1, h)
    }
    // soft sheen patches
    for (let i = 0; i < 8; i++) {
      const g = ctx.createRadialGradient(rng() * w, rng() * h, 0, rng() * w, rng() * h, 140)
      g.addColorStop(0, 'rgba(255,200,130,0.07)')
      g.addColorStop(1, 'rgba(255,200,130,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }
  }, { repeat })
  return tex
}

export function marbleTexture(repeat = [2, 5]) {
  const rng = seeded(31)
  return canvasTexture(512, 512, (ctx, w, h) => {
    const n = 4
    const cell = w / n
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const dark = (i + j) % 2 === 0
        ctx.fillStyle = dark ? '#1c2a4a' : '#e6d6b7'
        ctx.fillRect(i * cell, j * cell, cell, cell)
        // marble veining
        for (let v = 0; v < 5; v++) {
          ctx.strokeStyle = dark ? `rgba(110,150,210,${0.06 + rng() * 0.1})` : `rgba(150,120,80,${0.08 + rng() * 0.08})`
          ctx.lineWidth = 1 + rng() * 1.5
          ctx.beginPath()
          let px = i * cell + rng() * cell
          let py = j * cell
          ctx.moveTo(px, py)
          for (let s = 0; s < 4; s++) {
            px += (rng() - 0.5) * 36
            py += cell / 4
            ctx.lineTo(px, py)
          }
          ctx.stroke()
        }
        ctx.strokeStyle = 'rgba(242,196,106,0.55)'
        ctx.lineWidth = 2
        ctx.strokeRect(i * cell + 1, j * cell + 1, cell - 2, cell - 2)
        ctx.fillStyle = 'rgba(242,196,106,0.65)'
        const d = 5
        ctx.beginPath()
        ctx.moveTo(i * cell, j * cell + d)
        ctx.lineTo(i * cell + d, j * cell)
        ctx.lineTo(i * cell + cell - d, j * cell)
        ctx.lineTo(i * cell + cell, j * cell + d)
        ctx.lineTo(i * cell + cell, j * cell + cell - d)
        ctx.lineTo(i * cell + cell - d, j * cell + cell)
        ctx.lineTo(i * cell + d, j * cell + cell)
        ctx.lineTo(i * cell, j * cell + cell - d)
        ctx.closePath()
        ctx.fill()
      }
    }
  }, { repeat })
}

export function grassTexture(repeat = [10, 10]) {
  const rng = seeded(11)
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#173a33'
    ctx.fillRect(0, 0, w, h)
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, 'rgba(38,92,68,0.45)')
    grad.addColorStop(0.5, 'rgba(12,40,38,0.35)')
    grad.addColorStop(1, 'rgba(32,82,72,0.4)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    noiseSpeckle(ctx, w, h, 2600, ['#1f4d3f', '#245a45', '#13342f', '#2c664e', '#0f2c2b', '#35735a'], rng, 2.4)
    for (let i = 0; i < 380; i++) {
      ctx.strokeStyle = `rgba(${60 + rng() * 50},${120 + rng() * 60},${80 + rng() * 40},${0.14 + rng() * 0.22})`
      ctx.lineWidth = 1
      const x = rng() * w
      const y = rng() * h
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (rng() - 0.5) * 5, y - 4 - rng() * 6)
      ctx.stroke()
    }
  }, { repeat })
}

export function asphaltTexture() {
  const rng = seeded(5)
  return canvasTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#151a2c'
    ctx.fillRect(0, 0, w, h)
    noiseSpeckle(ctx, w, h, 6000, ['#1f253b', '#0d1120', '#252b44', '#11162a', '#2a3049'], rng, 2.2)
    // subtle tire sheen
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(80,95,150,0.08)')
    g.addColorStop(0.5, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(70,80,130,0.1)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    // dashed center line
    const cy = h * 0.5
    ctx.fillStyle = '#e3b75f'
    for (let x = 20; x < w; x += 150) {
      ctx.fillRect(x, cy - 4, 82, 8)
    }
    ctx.fillStyle = 'rgba(242,196,106,0.2)'
    for (let x = 20; x < w; x += 150) ctx.fillRect(x - 4, cy - 6, 90, 12)
    // faint edge lines
    ctx.fillStyle = 'rgba(220,210,190,0.16)'
    ctx.fillRect(0, 18, w, 3)
    ctx.fillRect(0, h - 21, w, 3)
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping })
}

export function sidewalkTexture(repeat = [8, 1]) {
  const rng = seeded(17)
  return canvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#555a70'
    ctx.fillRect(0, 0, w, h)
    noiseSpeckle(ctx, w, h, 900, ['#62677c', '#4a4f64', '#6b6f83', '#42475c'], rng, 2)
    for (let x = 0; x < w; x += 64) {
      ctx.fillStyle = 'rgba(10,13,26,0.5)'
      ctx.fillRect(x, 0, 2, h)
      ctx.fillStyle = 'rgba(255,255,255,0.07)'
      ctx.fillRect(x + 2, 0, 1, h)
    }
    ctx.fillStyle = 'rgba(10,13,26,0.55)'
    ctx.fillRect(0, h - 3, w, 3)
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(0, 0, w, 2)
  }, { repeat })
}

export function stoneTexture(repeat = [2, 5]) {
  const rng = seeded(23)
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8d8676'
    ctx.fillRect(0, 0, w, h)
    const rows = 4
    const cols = 2
    const rh = h / rows
    const cw = w / cols
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const off = r % 2 ? cw / 2 : 0
        for (let k = -1; k < 2; k++) {
          const x = c * cw + off + k * cw
          ctx.fillStyle = ['#b9ae98', '#c8bca4', '#a99f8b', '#beb198', '#d0c4ab'][Math.floor(rng() * 5)]
          ctx.fillRect(x + 3, r * rh + 3, cw - 6, rh - 6)
          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = 'rgba(70,60,50,0.07)'
            ctx.fillRect(x + 8 + rng() * (cw - 24), r * rh + 8 + rng() * (rh - 20), 14 + rng() * 28, 2)
          }
        }
      }
    }
    noiseSpeckle(ctx, w, h, 1200, ['#958b77', '#d3c7af', '#857c6a'], rng, 2)
  }, { repeat })
}

export function poolTexture() {
  const rng = seeded(41)
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#0f6686')
    g.addColorStop(0.5, '#1aa3b8')
    g.addColorStop(1, '#0b4d70')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = `rgba(150,245,255,${0.08 + rng() * 0.2})`
      ctx.lineWidth = 1.5 + rng() * 2
      ctx.beginPath()
      const y = rng() * h
      for (let x = 0; x <= w; x += 16) {
        const yy = y + Math.sin((x / w) * Math.PI * 4 + i) * 6
        if (x === 0) ctx.moveTo(x, yy)
        else ctx.lineTo(x, yy)
      }
      ctx.stroke()
    }
  }, { repeat: [2, 2] })
}

/* ── Rugs ────────────────────────────────────────────────── */

export function rugTexture(style = 'medallion', a = '#7a1f32', b = '#f0dfbf', c = '#d6a14a') {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = a
    ctx.fillRect(0, 0, w, h)
    // border bands
    ctx.strokeStyle = c
    ctx.lineWidth = 14
    ctx.strokeRect(16, 16, w - 32, h - 32)
    ctx.strokeStyle = b
    ctx.lineWidth = 4
    ctx.strokeRect(34, 34, w - 68, h - 68)
    ctx.strokeStyle = c
    ctx.lineWidth = 2
    ctx.strokeRect(44, 44, w - 88, h - 88)
    // corner fans
    for (const [cx, cy] of [[56, 56], [w - 56, 56], [56, h - 56], [w - 56, h - 56]]) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(cx, cy, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = a
      ctx.beginPath()
      ctx.arc(cx, cy, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = b
      ctx.beginPath()
      ctx.arc(cx, cy, 6, 0, Math.PI * 2)
      ctx.fill()
    }
    const cx = w / 2
    const cy = h / 2
    if (style === 'medallion') {
      // art deco fan + diamond centre
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2
        ctx.strokeStyle = i % 2 ? c : b
        ctx.lineWidth = i % 2 ? 5 : 3
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(ang) * 52, cy + Math.sin(ang) * 52)
        ctx.lineTo(cx + Math.cos(ang) * 138, cy + Math.sin(ang) * 138)
        ctx.stroke()
      }
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(Math.PI / 4)
      ctx.strokeStyle = c
      ctx.lineWidth = 8
      ctx.strokeRect(-56, -56, 112, 112)
      ctx.fillStyle = b
      ctx.fillRect(-32, -32, 64, 64)
      ctx.fillStyle = a
      ctx.fillRect(-15, -15, 30, 30)
      ctx.restore()
      ctx.strokeStyle = c
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(cx, cy, 168, 0, Math.PI * 2)
      ctx.stroke()
      // zig-zag border
      ctx.strokeStyle = b
      ctx.lineWidth = 3
      ctx.beginPath()
      const pad = 62
      const step = 28
      for (let x = pad; x <= w - pad; x += step) {
        ctx.lineTo(x, pad + 12)
        ctx.lineTo(x + step / 2, pad)
      }
      ctx.stroke()
    } else if (style === 'runner') {
      for (let y = 90; y < h - 70; y += 90) {
        ctx.save()
        ctx.translate(cx, y)
        ctx.rotate(Math.PI / 4)
        ctx.strokeStyle = c
        ctx.lineWidth = 6
        ctx.strokeRect(-34, -34, 68, 68)
        ctx.fillStyle = b
        ctx.fillRect(-18, -18, 36, 36)
        ctx.fillStyle = a
        ctx.fillRect(-7, -7, 14, 14)
        ctx.restore()
        // side chevrons
        ctx.strokeStyle = b
        ctx.lineWidth = 3
        for (const sx of [72, w - 72]) {
          ctx.beginPath()
          ctx.moveTo(sx - 12, y - 22)
          ctx.lineTo(sx + 12, y)
          ctx.lineTo(sx - 12, y + 22)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(sx + 12, y - 22)
          ctx.lineTo(sx - 12, y)
          ctx.lineTo(sx + 12, y + 22)
          ctx.stroke()
        }
      }
    } else if (style === 'scallop') {
      // scalloped fans from top for fancy foyer rugs
      for (let y = 120; y <= h - 100; y += 124) {
        for (let x = 100; x <= w - 80; x += 104) {
          for (let r = 44; r > 8; r -= 12) {
            ctx.fillStyle = r === 44 ? c : r === 32 ? b : r === 20 ? c : a
            ctx.beginPath()
            ctx.arc(x, y, r, Math.PI, 0)
            ctx.closePath()
            ctx.fill()
          }
        }
      }
    } else if (style === 'diamond') {
      for (let i = -2; i < 8; i++) {
        for (let j = -2; j < 8; j++) {
          const x = i * 88 + (j % 2 ? 44 : 0) + 30
          const y = j * 76 + 20
          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(Math.PI / 4)
          ctx.strokeStyle = (i + j) % 2 ? c : b
          ctx.lineWidth = 3
          ctx.strokeRect(-24, -24, 48, 48)
          ctx.fillStyle = (i + j) % 2 ? 'rgba(242,196,106,0.18)' : 'rgba(248,236,212,0.12)'
          ctx.fillRect(-24, -24, 48, 48)
          ctx.restore()
        }
      }
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 8 })
}

export function runnerTexture(a = '#13254c', b = '#f0dfbf', c = '#d6a14a') {
  return canvasTexture(256, 1024, (ctx, w, h) => {
    ctx.fillStyle = a
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = c
    ctx.lineWidth = 9
    ctx.strokeRect(10, 0, w - 20, h)
    ctx.strokeStyle = b
    ctx.lineWidth = 3
    ctx.strokeRect(22, 0, w - 44, h)
    // chains of deco lozenges
    for (let y = 64; y < h; y += 148) {
      ctx.save()
      ctx.translate(w / 2, y)
      ctx.rotate(Math.PI / 4)
      ctx.strokeStyle = c
      ctx.lineWidth = 7
      ctx.strokeRect(-46, -46, 92, 92)
      ctx.strokeStyle = b
      ctx.lineWidth = 3
      ctx.strokeRect(-31, -31, 62, 62)
      ctx.fillStyle = b
      ctx.fillRect(-13, -13, 26, 26)
      ctx.fillStyle = a
      ctx.fillRect(-5, -5, 10, 10)
      ctx.restore()
      for (const sx of [48, w - 48]) {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.moveTo(sx, y - 64)
        ctx.lineTo(sx + 15, y - 34)
        ctx.lineTo(sx, y - 4)
        ctx.lineTo(sx - 15, y - 34)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = a
        ctx.beginPath()
        ctx.arc(sx, y - 34, 5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8 })
}

/* ── Pool, windows, art & signs ──────────────────────────── */

export function paintingTexture(variant = 0) {
  const rng = seeded(100 + variant * 13)
  return canvasTexture(384, 480, (ctx, w, h) => {
    const palettes = [
      ['#14284f', '#e28b4a', '#f3d48c', '#7e3b6e', '#4fb6b0'],
      ['#2a1838', '#e55d7c', '#f2c46a', '#5f48a8', '#f8e8cc'],
      ['#0e3640', '#4fe0c6', '#f3d48c', '#1a6470', '#e86a5a'],
      ['#4a1c24', '#f0b564', '#e8d6b8', '#7a2e3e', '#3d6c7a'],
      ['#1a2648', '#ff7b93', '#f8e8cc', '#5f79c8', '#f2c46a'],
    ]
    const pal = palettes[variant % palettes.length]
    ctx.fillStyle = pal[0]
    ctx.fillRect(0, 0, w, h)
    const kind = variant % 4
    if (kind === 0) {
      // moon over deco city
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, pal[0])
      g.addColorStop(0.65, pal[3])
      g.addColorStop(1, pal[1])
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = pal[2]
      ctx.beginPath()
      ctx.arc(w * 0.68, h * 0.26, 74, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal[0]
      ctx.beginPath()
      ctx.arc(w * 0.63, h * 0.23, 66, 0, Math.PI * 2)
      ctx.fill()
      for (let i = 0; i < 7; i++) {
        const bw = 34 + rng() * 34
        const bh = 90 + rng() * 165
        const x = 24 + i * 52
        ctx.fillStyle = i % 2 ? pal[0] : '#0b1228'
        ctx.fillRect(x, h - bh, bw, bh)
        ctx.fillStyle = pal[2]
        for (let wy = h - bh + 14; wy < h - 12; wy += 24) {
          for (let wx = x + 8; wx < x + bw - 8; wx += 16) {
            if (rng() > 0.45) ctx.fillRect(wx, wy, 6, 9)
          }
        }
      }
    } else if (kind === 1) {
      // bold abstract arcs
      for (let i = 0; i < 9; i++) {
        ctx.strokeStyle = pal[1 + (i % 4)]
        ctx.lineWidth = 10 + rng() * 28
        ctx.beginPath()
        ctx.arc(w * (0.2 + rng() * 0.6), h * (0.25 + rng() * 0.6), 50 + rng() * 170, rng() * 6.28, rng() * 6.28 + 1.6 + rng() * 2)
        ctx.stroke()
      }
      ctx.fillStyle = pal[2]
      ctx.beginPath()
      ctx.arc(w * 0.5, h * 0.48, 46, 0, Math.PI * 2)
      ctx.fill()
    } else if (kind === 2) {
      // stylised portrait silhouette
      const g = ctx.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h * 0.5, w * 0.8)
      g.addColorStop(0, pal[4])
      g.addColorStop(0.65, pal[3])
      g.addColorStop(1, pal[0])
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = pal[2]
      ctx.beginPath()
      ctx.ellipse(w / 2, h * 0.4, 58, 74, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal[1]
      ctx.beginPath()
      ctx.moveTo(w / 2 - 140, h)
      ctx.quadraticCurveTo(w / 2 - 120, h * 0.62, w / 2 - 34, h * 0.55)
      ctx.lineTo(w / 2 + 34, h * 0.55)
      ctx.quadraticCurveTo(w / 2 + 120, h * 0.62, w / 2 + 140, h)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = pal[0]
      ctx.beginPath()
      ctx.ellipse(w / 2, h * 0.3, 72, 44, -0.2, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal[2]
      ctx.beginPath()
      ctx.moveTo(w / 2 - 88, h * 0.2)
      ctx.lineTo(w / 2 - 50, h * 0.04)
      ctx.lineTo(w / 2 - 18, h * 0.2)
      ctx.lineTo(w / 2 + 22, h * 0.03)
      ctx.lineTo(w / 2 + 54, h * 0.2)
      ctx.lineTo(w / 2 + 94, h * 0.08)
      ctx.lineTo(w / 2 + 78, h * 0.26)
      ctx.closePath()
      ctx.fill()
    } else {
      // geometric boop-heart pop art
      ctx.fillStyle = pal[1]
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = pal[i % 2 ? 2 : 0]
        ctx.beginPath()
        ctx.moveTo(w / 2, h / 2)
        ctx.arc(w / 2, h / 2, 380, (i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2)
        ctx.closePath()
        ctx.fill()
      }
      ctx.fillStyle = pal[3]
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal[2]
      ctx.beginPath()
      const cx = w / 2
      const cy = h / 2
      ctx.moveTo(cx, cy + 58)
      ctx.bezierCurveTo(cx - 95, cy - 5, cx - 52, cy - 74, cx, cy - 24)
      ctx.bezierCurveTo(cx + 52, cy - 74, cx + 95, cy - 5, cx, cy + 58)
      ctx.fill()
    }
    // painterly vignette + grain
    const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.8)
    vg.addColorStop(0, 'rgba(0,0,0,0)')
    vg.addColorStop(1, 'rgba(0,0,0,0.3)')
    ctx.fillStyle = vg
    ctx.fillRect(0, 0, w, h)
    noiseSpeckle(ctx, w, h, 500, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.12)'], rng, 1.6)
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 8 })
}

export function signTexture(text = 'THE IVORY', sub = '') {
  return canvasTexture(1024, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(9,13,32,0.9)'
    ctx.fillRect(8, 8, w - 16, h - 16)
    ctx.strokeStyle = '#f2c46a'
    ctx.lineWidth = 5
    ctx.strokeRect(14, 14, w - 28, h - 28)
    ctx.strokeStyle = 'rgba(242,196,106,0.4)'
    ctx.lineWidth = 2
    ctx.strokeRect(26, 26, w - 52, h - 52)
    ctx.fillStyle = '#f8ecd4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '400 102px Limelight, Georgia, serif'
    ctx.shadowColor = 'rgba(242,196,106,0.55)'
    ctx.shadowBlur = 16
    ctx.fillText(text, w / 2, h / 2 + 6)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#f2c46a'
    for (const x of [70, w - 70]) {
      ctx.save()
      ctx.translate(x, h / 2)
      ctx.rotate(Math.PI / 4)
      ctx.fillRect(-11, -11, 22, 22)
      ctx.restore()
    }
    if (sub) {
      ctx.font = '700 20px DM Sans, sans-serif'
      ctx.fillStyle = '#f2c46a'
      ctx.fillText(sub, w / 2, h - 42)
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 8 })
}

export function vanLabelTexture(text = 'FLEUR') {
  return canvasTexture(512, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#f3e6cc'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#8c243a'
    ctx.fillRect(0, 126, w, 16)
    ctx.fillRect(0, 150, w, 5)
    ctx.fillStyle = '#14203f'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '400 96px Limelight, Georgia, serif'
    ctx.fillText(text, w / 2 + 34, 72)
    // little flower mark
    ctx.save()
    ctx.translate(86, 70)
    ctx.fillStyle = '#d4575f'
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3)
      ctx.beginPath()
      ctx.ellipse(0, -25, 12, 22, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#f2c46a'
    ctx.beginPath()
    ctx.arc(0, 0, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 8 })
}

export function windowGlowTexture() {
  const rng = seeded(77)
  return canvasTexture(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0a1a3d')
    g.addColorStop(0.55, '#1a3b72')
    g.addColorStop(1, '#3a5a95')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    // stylised art-deco skyline + stars
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    for (let i = 0; i < 30; i++) ctx.fillRect(rng() * w, rng() * h * 0.55, 2, 2)
    ctx.fillStyle = '#f8ecd4'
    ctx.beginPath()
    ctx.arc(w * 0.7, h * 0.25, 30, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0e1c3c'
    for (let i = 0; i < 6; i++) {
      const bw = 26 + rng() * 22
      const bh = 50 + rng() * 110
      const x = 6 + i * 42
      ctx.fillRect(x, h - bh, bw, bh)
    }
    ctx.fillStyle = '#f2c46a'
    for (let i = 0; i < 36; i++) ctx.fillRect(10 + rng() * (w - 20), h * 0.62 + rng() * h * 0.3, 4, 6)
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: 4 })
}

/* ── Sprites ─────────────────────────────────────────────── */

export function glowTexture(rgb = '255,210,130', core = 1) {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    g.addColorStop(0, `rgba(${rgb},${0.95 * core})`)
    g.addColorStop(0.22, `rgba(${rgb},${0.55 * core})`)
    g.addColorStop(0.55, `rgba(${rgb},${0.14 * core})`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })
}

export function heartTexture(color = '#ff7890', color2 = '#ffb4c2') {
  return canvasTexture(96, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.translate(w / 2, h / 2 + 4)
    ctx.scale(1.06, 1.06)
    const g = ctx.createLinearGradient(0, -34, 0, 34)
    g.addColorStop(0, color2)
    g.addColorStop(1, color)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, 32)
    ctx.bezierCurveTo(-52, -2, -34, -42, 0, -16)
    ctx.bezierCurveTo(34, -42, 52, -2, 0, 32)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.beginPath()
    ctx.ellipse(-16, -15, 6, 9, -0.5, 0, Math.PI * 2)
    ctx.fill()
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })
}

export function sparkleTexture(rgb = '255,235,180') {
  return canvasTexture(96, 96, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    const cx = w / 2
    const cy = h / 2
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 46)
    g.addColorStop(0, `rgba(${rgb},1)`)
    g.addColorStop(0.25, `rgba(${rgb},0.65)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, 46, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgba(${rgb},1)`
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2
      const r = i % 2 === 0 ? 46 : 7
      const x = cx + Math.cos(ang) * r
      const y = cy + Math.sin(ang) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })
}

export function moonTexture() {
  const rng = seeded(63)
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    const g = ctx.createRadialGradient(w * 0.42, h * 0.4, 8, w / 2, h / 2, w * 0.46)
    g.addColorStop(0, '#fff9e8')
    g.addColorStop(0.7, '#f4e3bd')
    g.addColorStop(1, '#d6bd8e')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(160,130,95,0.25)'
    for (let i = 0; i < 12; i++) {
      ctx.beginPath()
      ctx.arc(w * (0.25 + rng() * 0.5), h * (0.25 + rng() * 0.5), 5 + rng() * 18, 0, Math.PI * 2)
      ctx.fill()
    }
  }, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping })
}

export function skylineTexture() {
  const rng = seeded(88)
  return canvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#121a3c'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = rng() > 0.5 ? '#f2c46a' : '#ffb05c'
      ctx.globalAlpha = 0.35 + rng() * 0.6
      const x = 12 + (i % 6) * 40 + rng() * 12
      const y = 30 + Math.floor(i / 6) * 70 + rng() * 24
      ctx.fillRect(x, y, 12, 18)
    }
    ctx.globalAlpha = 1
  }, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping })
}
