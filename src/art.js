// All art is drawn on a one-pixel grid. Cache the landscape and light masks separately.
const W = 416,
  H = 224,
  ink = '#2c2344',
  fir = '#193358',
  white = '#fffced',
  gold = '#ffcc54',
  wine = '#7a2d4b'
const round = Math.round,
  sin = Math.sin,
  cos = Math.cos,
  max = Math.max,
  min = Math.min,
  dist = Math.hypot
let g,
  seed = 761,
  lights = [],
  stars = []
function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function pick(a) {
  return a[Math.floor(rand() * a.length)]
}
function canvas(w = W, h = H) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  return c
}
function r(x, y, w, h, c) {
  g.fillStyle = c
  g.fillRect(round(x), round(y), round(w), round(h))
}
function dot(x, y, c) {
  r(x, y, 1, 1, c)
}
function oval(x, y, a, b, c) {
  for (let j = -b; j <= b; j++) {
    let k = round(a * Math.sqrt(1 - (j / (b + 0.3)) ** 2))
    r(x - k, y + j, k * 2 + 1, 1, c)
  }
}
function line(x, y, u, v, c, t = 1) {
  const n = max(1, Math.abs(x - u), Math.abs(y - v))
  for (let i = 0; i <= n; i++) r(x + ((u - x) * i) / n, y + ((v - y) * i) / n, t, t, c)
}
function box(x, y, w, h, c, b = 1) {
  r(x + b, y, w - 2 * b, h, c)
  r(x, y + b, w, h - 2 * b, c)
}
function glow(x, y, rad, col, alpha = 1) {
  let grad = g.createRadialGradient(x, y, 0, x, y, rad)
  grad.addColorStop(0, col)
  grad.addColorStop(1, col.slice(0, 7) + '00')
  let old = g.globalAlpha
  g.globalAlpha *= alpha
  r(x - rad, y - rad, 2 * rad, 2 * rad, grad)
  g.globalAlpha = old
}
function shine(x, y, c, s = 2) {
  r(x - s, y, s * 2 + 1, 1, c)
  r(x, y - s, 1, s * 2 + 1, c)
  dot(x, y, white)
}
function star(x, y) {
  for (let [i, c] of [
    [1, '#b3513a'],
    [0, gold],
  ]) {
    r(x - 1, y - 5 + i, 3, 8, c)
    r(x - 3, y - 2 + i, 7, 5, c)
    r(x - 5, y - 2 + i, 11, 2, c)
    r(x - 4, y + i, 9, 1, c)
    r(x - 3, y + 3 + i, 2, 2, c)
    r(x + 2, y + 3 + i, 2, 2, c)
  }
  shine(x - 1, y - 1, white)
}
function bulb(x, y, c, tree = false) {
  box(x - 2, y - 1, 5, 5, ink)
  box(x - 1, y, 3, 3, c)
  dot(x, y, white)
  if (
    tree ||
    y > 64 ||
    (Math.abs(x - 339) > 11 &&
      Math.abs(x - 73) > 22 &&
      Math.abs(x - 30) > 5 &&
      Math.abs(x - 385) > 5)
  )
    lights.push([x, y, c])
}
const bulbs = ['#ff5857', '#ffce42', '#58f5d4', '#ff95c2', '#ffdb49']
function festoon(x, y, u, v, sag, num) {
  let at = (t) => round(y + (v - y) * t + sin(Math.PI * t) * sag)
  for (let i = x; i <= u; i++) r(i, at((i - x) / (u - x)), 1, 2, fir)
  for (let i = 0; i < num; i++) {
    let t = (i + 0.5) / num
    bulb(round(x + t * (u - x)), at(t) + 2, bulbs[i % 5])
  }
}
function pine(x, y, h, style = 0) {
  const S = h / 44,
    snow = style !== 2,
    dark = style === 1
  function p(a, b, w, d, c) {
    r(
      x + round(a * S),
      y + round(b * S),
      max(1, round((a + w) * S) - round(a * S)),
      max(1, round((b + d) * S) - round(b * S)),
      c
    )
  }
  const shade = dark ? '#304d86' : '#7899de',
    mid = dark ? '#4971ac' : '#b1ceff',
    top = dark ? '#719cce' : '#effbff'
  oval(x + 2, y - 1, round(12 * S), round(3 * S), '#4863ab90')
  p(-3, -11, 7, 11, ink)
  p(-2, -8, 5, 7, '#643754')
  p(-2, -6, 2, 4, '#aa665b')
  for (let i = 0; i < 3; i++) {
    const half = 13 - 2 * i,
      base = -6 - 10 * i
    for (let j = 0; j < 16; j++) {
      const a = 1 + Math.floor(half * (j / 16) ** 1.25)
      p(-a, base - 16 + j, 2 * a + 1, 1, fir)
      if (j > 1) p(-a + 1, base - 16 + j, 2 * a - 1, 1, dark ? '#254575' : '#205070')
    }
    for (let j = -half + 2; j < half; j += 4) {
      let m = base + round((1 - Math.abs(j) / half) * 2) + round(rand() * 2)
      p(j - 2, base - 3, 5, m - base + 3, fir)
      p(j - 1, base - 5, 3, m - base + 4, dark ? '#234065' : '#257180')
      p(j - 1, base - 5, 2, m - base + 2, dark ? '#345887' : '#38a094')
    }
    if (snow) {
      for (let j = 0; j < 14; j++) {
        const a = 1 + Math.floor(half * (j / 14) ** 1.4)
        p(-a, base - 17 + j, 2 * a + 1, 1, shade)
        p(-a, base - 17 + j, round(1.6 * a) + 1, 1, mid)
        p(-a, base - 17 + j, a + 1, 1, top)
      }
      for (let j = -half + 1; j < half; j += 4) {
        let m = round(rand() * 2) + round(2 - (2 * Math.abs(j)) / half)
        p(j - 1, base - 5, 4, m + 2, shade)
        p(j - 2, base - 6, 5, m + 2, mid)
        if (j < half * 0.45) p(j - 2, base - 6, 4, m + 1, top)
      }
    } else {
      for (let j = 0; j < 12; j++) {
        let a = round((half * j) / 15)
        p(-a, base - 16 + j, round(1.4 * a) + 1, 1, '#29947a')
      }
      for (let j = -half + 2; j < half - 2; j += 4) {
        p(j, base - 6, 2, 3, '#43b37e')
        p(j - 1, base - 5, 2, 2, '#67cc85')
      }
    }
  }
}
function gift(x, y, c, d, w = 10) {
  box(x - 1, y - w + 1, w + 2, w, ink)
  r(x, y - w + 2, w, w - 2, c)
  r(x, y - 2, w, 2, d)
  r(x, y - w + 4, w, 1, d)
  r(x - 1, y - w + 1, w + 2, 2, c)
  r(x + round(w / 2) - 1, y - w + 1, 2, w - 1, gold)
  for (let j of [-1, 1]) {
    let u = x + round(w / 2) + j * 2
    box(u - 2, y - w - 2, 4, 4, gold)
    dot(u, y - w - 1, d)
  }
}
function spruce(x, y) {
  pine(x, y, 73, 2)
  for (let i = 0; i < 4; i++) {
    let a = 7 + 4 * i,
      b = y - 56 + i * 12
    for (let j = -a; j <= a; j++) r(x + j, b + round(4 * cos((j / a) * 1.6)), 1, 2, '#fcb84b')
    for (let j = 0; j < 3 + i; j++) {
      let k = round(-a + (2 * a * j) / (2 + i))
      bulb(x + k, b + round(4 * cos((k / a) * 1.6)) + 1, bulbs[(j + i) % 5], true)
    }
    for (let j = -a + 3; j < a; j += 9) {
      box(x + j - 2, b - 4, 5, 5, '#b32855')
      box(x + j - 2, b - 4, 4, 4, '#ff504e')
      dot(x + j - 1, b - 3, white)
    }
  }
  gift(x - 18, y - 1, '#e73854', '#a52e50', 12)
  gift(x - 7, y + 1, '#26b7af', '#1c6284', 8)
  gift(x + 7, y - 1, '#e44165', '#912756', 10)
}
function fence(x, y, n) {
  r(x, y - 11, n * 14, 9, ink)
  r(x, y - 9, n * 14, 5, '#895072')
  r(x, y - 9, n * 14, 2, '#c57974')
  r(x, y - 12, n * 14, 2, '#d0e9ff')
  for (let i = 0; i <= n; i++) {
    let a = x + i * 14
    box(a - 3, y - 14, 7, 15, ink)
    r(a - 2, y - 12, 5, 11, '#885279')
    r(a - 2, y - 12, 2, 11, '#d68a78')
    box(a - 4, y - 16, 9, 5, '#96aeed')
    box(a - 4, y - 16, 8, 4, '#eefbff')
  }
}
function lamp(x, y) {
  oval(x, y, 8, 3, '#7594d1')
  box(x - 4, y - 5, 9, 6, ink)
  r(x - 2, y - 27, 5, 24, ink)
  r(x - 1, y - 23, 1, 18, '#916281')
  box(x - 5, y - 34, 11, 13, ink, 2)
  r(x - 4, y - 32, 9, 8, '#fa914b')
  r(x - 3, y - 31, 7, 6, gold)
  r(x - 2, y - 31, 4, 6, '#fffeb7')
  r(x, y - 32, 1, 8, '#eb7744')
  box(x - 7, y - 35, 15, 4, ink)
  box(x - 5, y - 38, 11, 5, ink)
  r(x - 1, y - 40, 3, 3, ink)
  box(x - 6, y - 36, 13, 3, '#eaf4ff')
  box(x - 3, y - 38, 7, 4, white)
  r(x - 3, y - 20, 7, 3, '#d62e51')
  r(x + 2, y - 18, 3, 6, '#d62e51')
  glow(x, y - 28, 22, '#ffb945', 0.52)
  lights.push([x, y - 28, '#ff9e35'])
}
function bush(x, y) {
  oval(x, y, 11, 3, '#779fdb')
  for (let [a, b] of [
    [5, 0],
    [-5, -1],
    [0, -4],
  ]) {
    oval(x + a, y + b - 3, 6, 5, fir)
    oval(x + a, y + b - 4, 5, 4, '#297489')
    oval(x + a, y + b - 6, 6, 3, '#a6c3fa')
    oval(x + a - 1, y + b - 7, 5, 2, '#e7faff')
    box(x + a - 3, y + b - 4, 3, 3, '#e43e5c')
    r(x + a, y + b - 2, 2, 2, '#ff645a')
  }
}
function snowman(x, y) {
  oval(x + 2, y, 15, 4, '#809fdf')
  for (let a of [-1, 1]) {
    line(x + 6 * a, y - 11, x + 17 * a, y - 18, '#683f58', 2)
    line(x + 14 * a, y - 16, x + 14 * a, y - 21, '#683f58')
  }
  for (let [b, w] of [
    [-10, 11],
    [-24, 9],
  ]) {
    oval(x, y + b, w, w - 1, '#6988bf')
    oval(x, y + b - 1, w - 1, w - 2, '#b1d7ff')
    oval(x - 2, y + b - 2, w - 3, w - 3, '#fffefe')
  }
  for (let a of [-1, 1]) {
    r(x + a * 4 - 1, y - 26, 2, 3, ink)
    r(x + a * 6 - 2, y - 22, 3, 2, '#ffac9a')
  }
  box(x - 10, y - 19, 20, 5, '#9b2852')
  r(x - 9, y - 19, 17, 3, '#ff4543')
  r(x + 3, y - 17, 5, 10, '#d22e4b')
  r(x + 3, y - 11, 5, 2, gold)
  for (let b of [-12, -7]) r(x - 2, y + b, 2, 2, ink)
  box(x - 11, y - 33, 22, 4, ink)
  box(x - 7, y - 41, 14, 10, ink)
  r(x - 5, y - 40, 3, 7, '#47476a')
  r(x - 7, y - 36, 14, 3, '#db354d')
  box(x - 8, y - 42, 15, 3, white)
  r(x + 4, y - 37, 5, 2, '#22ab79')
  r(x + 4, y - 36, 2, 2, '#ff523a')
}
function wreath(x, y) {
  for (let j = 0; j < 16; j++) {
    let a = x + round(6 * sin(j * 0.393)),
      b = y + round(6 * cos(j * 0.393))
    box(a - 2, b - 2, 5, 5, '#154654')
    box(a - 2, b - 2, 4, 4, j % 2 ? '#37ae71' : '#148267')
    if (j % 3 === 0) r(a - 1, b - 1, 2, 2, gold)
  }
  for (let i of [-1, 1]) {
    box(x + i * 3 - 2, y + 3, 5, 5, '#ed2d46')
    r(x + 2 * i - 1, y + 7, 2, 3, '#d61e42')
  }
  r(x - 1, y + 4, 3, 3, '#ff915a')
}
function lodge() {
  // Honey-coloured timber, dormer, garlands, and a brick chimney.
  oval(208, 69, 65, 9, '#7796d8')
  box(150, 30, 116, 43, ink)
  r(152, 34, 112, 35, '#843e46')
  for (let j = 39; j < 67; j += 6) {
    r(153, j, 110, 5, '#bf5a40')
    r(153, j, 110, 2, '#e98a4f')
    for (let a = 0; a < 5; a++) r(153 + round(rand() * 104), j + 3, 4, 1, '#93403d')
  }
  for (let x of [151, 188, 222, 259]) {
    r(x, 38, 6, 32, '#612f42')
    r(x + 1, 38, 3, 31, '#aa4d38')
    r(x + 1, 41, 1, 28, '#ffc06b')
  }
  for (let x of [170, 246]) {
    box(x - 13, 42, 27, 24, '#702c39')
    r(x - 11, 43, 23, 21, '#44243a')
    for (let i of [-9, 1])
      for (let j of [45, 54]) {
        r(x + i, j, 8, 7, '#ff9237')
        r(x + i + 1, j, 6, 6, '#ffdb58')
        r(x + i + 2, j + 1, 4, 5, '#fff7a4')
      }
    r(x - 14, 63, 29, 4, '#713046')
    box(x - 14, 62, 29, 3, '#b8d8ff')
    r(x - 12, 62, 23, 2, white)
    glow(x, 53, 24, '#ff9d27', 0.55)
  }
  box(195, 39, 26, 34, ink)
  box(197, 41, 22, 29, '#ffac44')
  r(199, 43, 18, 27, '#fff091')
  r(202, 45, 12, 24, '#fffac2')
  for (let j = 0; j < 3; j++) {
    r(193 - 2 * j, 70 + j * 3, 30 + 4 * j, 4, ink)
    r(194 - 2 * j, 70 + j * 3, 28 + 4 * j, 2, '#ec9260')
  }
  box(196, 72, 24, 15, '#8b3454')
  r(197, 72, 22, 13, '#de3448')
  for (let x of [199, 215]) r(x, 72, 2, 13, gold)
  for (let j = 0; j < 3; j++) {
    r(207 - j, 78 + j, 2, 2, white)
    r(208 + j, 78 + j, 2, 2, white)
  }
  glow(208, 65, 29, '#ffbb31', 0.45)
  box(240, 5, 15, 20, ink)
  r(242, 6, 11, 18, '#a44143')
  for (let j = 7; j < 19; j += 4) r(242, j, 11, 1, '#fa8860')
  box(238, 4, 19, 5, ink)
  box(238, 2, 19, 5, '#d8edff')
  r(240, 2, 12, 2, white)
  for (let j = 0; j < 31; j++) {
    let a = round(j * 0.53)
    r(158 - a, 8 + j, 100 + a * 2, 1, ink)
    if (j > 1 && j < 28)
      r(
        160 - a,
        8 + j,
        96 + a * 2,
        1,
        j % 6 === 4 ? '#98253e' : j % 6 === 5 ? '#b7343c' : '#d94540'
      )
  }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 9; i++) {
      let x = 163 + i * 11 - (j % 2) * 5
      r(x, 10 + j * 6, 7, 1, '#f16043')
      r(x - 1, 10 + j * 6, 1, 4, '#b82b39')
    }
  for (let i = 0; i < 2; i++) {
    let x = i ? 256 : 159,
      a = i ? 1 : -1
    line(x, 9, x + a * 14, 35, '#92a2e0', 5)
    line(x, 8, x + a * 14, 34, '#f6fcff', 4)
  }
  box(156, 6, 104, 7, '#b1caf8')
  box(158, 5, 99, 6, '#fafcff')
  for (let i = 0; i < 15; i++) oval(161 + i * 6, 11, 4, round(rand() * 3), '#eefaff')
  box(141, 32, 134, 6, '#91aded')
  box(142, 31, 132, 5, '#effbff')
  for (let x = 146; x < 272; x += 6) r(x, 34, 2, round(rand() * 6), '#cef1ff')
  festoon(148, 36, 190, 35, 4, 7)
  festoon(225, 35, 267, 36, 4, 7)
  for (let j = 0; j < 31; j++) {
    let a = round(j * 1.04)
    r(207 - a, 6 + j, 3 + 2 * a, 1, ink)
    if (j > 4) r(212 - a, 6 + j, max(0, 2 * a - 7), 1, j % 4 ? '#9d443c' : '#803141')
  }
  for (let a of [-1, 1]) {
    line(206, 5, 206 + a * 33, 35, '#342740', 5)
    line(206, 4, 206 + a * 33, 34, '#9cb2e9', 5)
    line(207, 4, 207 + a * 33, 34, '#fbffff', 3)
  }
  wreath(208, 23)
  box(189, 34, 38, 12, ink)
  box(190, 35, 36, 10, '#ffbd62')
  r(191, 36, 34, 8, '#792d3c')
  const letters = ['8888f', '69996', 'e999e', '78997', 'f8e8f']
  letters.forEach((str, i) =>
    [...str].forEach((v, j) => {
      for (let k = 0; k < 4; k++)
        if (parseInt(v, 16) & (8 >> k)) dot(194 + i * 6 + k, 37 + j, '#fffac4')
    })
  )
  for (let x of [154, 261]) bush(x, 73)
}
function pool() {
  for (let [layer, c] of [
    [6, '#a9c8f7'],
    [4, '#effaff'],
    [2, '#779ddd'],
    [0, '#67b3e3'],
    [-3, '#83d6f4'],
  ]) {
    for (let [x, y, a, b] of [
      [314, 165, 46, 24],
      [284, 175, 19, 13],
      [340, 155, 24, 13],
      [328, 182, 19, 10],
    ])
      oval(x, y, a + layer, b + round(layer * 0.6), c)
  }
  for (let j = 0; j < 46; j++) {
    let x = 278 + Math.floor(rand() * 70),
      y = 150 + round(rand() * 32)
    if (dist((x - 314) / 42, (y - 165) / 22) < 1) {
      r(x, y, round(rand() * 12) + 2, 1, pick(['#b0efff', '#68bee8', '#96e5fc']))
      if (j % 7 === 0) line(x, y, x + 9, y - 6, '#b0efff')
    }
  }
  for (let [x, y] of [
    [284, 163],
    [318, 182],
    [343, 152],
  ])
    shine(x, y, '#edffff')
}
function landscape() {
  let c = canvas()
  r(0, 0, W, H, '#c4ddff')
  for (let i = 0; i < 190; i++) {
    let x = round(rand() * W),
      y = round(rand() * H),
      col = pick(['#cde6ff', '#bcd6fc', '#d0e6ff'])
    oval(x, y, 6 + round(rand() * 13), round(rand() * 6), col)
  }
  // A forked snow path with a softly trampled edge.
  for (let [wid, col] of [
    [18, '#b9d3fa'],
    [16, '#d6e8ff'],
    [13, '#e2efff'],
  ]) {
    for (let i = 18; i < 403; i += 2) {
      let y = 116 + sin(i / 42) * 6 + sin(i / 18) * 4
      oval(i, y, wid, wid - 4 + round(rand() * 2), col)
    }
    for (let y = 75; y < 224; y += 3)
      oval(208 + sin((y - 75) / 22) * 5, y, wid + round(rand() * 3), 10, col)
  }
  for (let i = 0; i < 1150; i++) {
    let x = round(rand() * W),
      y = round(rand() * H)
    r(x, y, 1 + round(rand() * 2), 1, pick(['#a5c2f1', '#ffffff', '#ecf7ff', '#b4cff8']))
    if (i % 17 === 0) {
      r(x - 1, y + 1, 5, 1, '#f0f8ff')
      r(x, y + 2, 5, 1, '#9ebbec')
    }
    if (i % 36 === 0) stars.push([x, y, rand() * 7])
  }
  for (let i = 0; i < 30; i++) {
    let x = round(rand() * W),
      y = round(rand() * H)
    if (y < 74 || Math.abs(x - 208) < 30 || Math.abs(y - 117) < 21) continue
    for (let j = -1; j <= 1; j++) line(x + j, y, x + j * 3, y - 2 - round(rand() * 2), '#719ad1')
    r(x - 2, y, 5, 1, '#f3ffff')
  }
  pool()
  r(0, 0, W, 42, '#243762')
  for (let i = 0; i < 3; i++)
    for (let x = -8; x < W + 30; x += 22 + round(rand() * 6))
      pine(x, i * 17 + 14 + round(rand() * 6), 46 + round(rand() * 23), 1)
  for (let x of [6, 270]) {
    fence(x, 64, 10)
    for (let j = 0; j < 3; j++) festoon(x + j * 46, 51, x + j * 46 + 46, 51, 5, 6)
  }
  for (let x of [10, 30, 97, 132, 282, 358, 400, 414]) bush(x, 65 + round(rand() * 9))
  for (let x of [4, 32, 117, 139, 278, 298, 375, 406])
    pine(x, 66 + round(rand() * 9), 44 + round(rand() * 22))
  let sky = g.createLinearGradient(0, 0, 0, 210)
  sky.addColorStop(0, '#14135833')
  sky.addColorStop(0.38, '#3d56b326')
  sky.addColorStop(0.62, '#9396fc08')
  sky.addColorStop(1, '#626ae035')
  r(0, 0, W, H, sky)
  lodge()
  spruce(73, 80)
  snowman(339, 78)
  for (let x of [31, 385]) lamp(x, 85)
  for (let i of [0, 1]) {
    let x = i ? 412 : 4
    for (let y of [90, 152, 185]) pine(x, y, 47 + round(rand() * 15))
    bush(x, 117)
    bush(x, 161)
    pine(x + (i ? -9 : 9), 203, 39)
  }
  for (let [x, y] of [
    [106, 138],
    [250, 145],
    [53, 188],
    [367, 144],
  ])
    bush(x, y)
  for (let [x, y] of [
    [112, 145],
    [254, 151],
  ])
    lamp(x, y)
  for (let x of [15, 131, 253, 361]) fence(x, 226, 3)
  for (let x of [8, 33, 64, 91, 153, 185, 228, 262, 292, 356, 389, 408])
    bush(x, 224 + round(rand() * 5))
  for (let x of [-3, 24, 69, 172, 245, 327, 397, 426]) pine(x, 241, 41 + round(rand() * 15))
  gift(88, 211, '#ed4256', '#972959', 10)
  gift(99, 213, '#37ad99', '#306089', 8)
  return c
}
