const $ = (id) => document.getElementById(id)
const cats = ['biscuit', 'mochi', 'pickles', 'beans', 'waffles', 'void', 'reginald', 'nugget']
const pads = [
  [44, 116],
  [129, 94],
  [285, 93],
  [374, 116],
  [73, 163],
  [142, 192],
  [276, 182],
  [353, 190],
]
const keys = new Set()
let images = {},
  world,
  field,
  mode = 'ready',
  beforePause = 'ready',
  player,
  queue,
  waiting,
  home,
  balls,
  effects,
  trail,
  snow,
  t = 0,
  elapsed = 0,
  tips = 0,
  streak = 0,
  smashes = 0,
  dash = 0,
  cool = 0,
  hurt = 0,
  freeze = 0,
  finish = 0,
  muted = false,
  sound,
  goal = null,
  held = false,
  walk = 0,
  facing = 'd',
  lastStep = 0,
  speech = 0,
  initial = true
// The shared scoreboards. Offline, a ride waits on this device and the game carries on as usual.
const scores = ShwimpScores.create({ game: 'shwimps-snow-taxi' })
let run
function showBoard(id) {
  document.querySelector('score-board').setAttribute('board', id)
  for (const b of document.querySelectorAll('.boards button'))
    b.setAttribute('aria-pressed', String(b.dataset.board === id))
}
// One optional errand per shift. Progress is committed only when the last rider gets home.
const jobs = [
  {
    item: 'Star',
    place: 'tree',
    x: 316,
    y: 169,
    dx: 73,
    dy: 84,
    top: 10,
    remark: 'You put the star back. I saw you make a wish.',
  },
  {
    item: 'Carrot',
    place: 'snowman',
    x: 155,
    y: 147,
    dx: 339,
    dy: 84,
    top: 35,
    remark: 'He can smell the holidays again. Excellent.',
  },
  {
    item: 'Cocoa',
    place: 'Catherine',
    x: 40,
    y: 167,
    dx: 184,
    dy: 84,
    top: 61,
    remark: 'For me? I suppose we can share.',
  },
]
const jobSave = 'shwimpErrands1',
  reward = 150
let job,
  jobIndex = 0,
  jobState,
  stamps = 0
try {
  const saved = JSON.parse(localStorage.getItem(jobSave))
  if (saved && jobs[saved.next] && Number.isInteger(saved.next)) {
    stamps = saved.stamps & 7
    jobIndex = saved.next
  }
} catch {}
function beginJob() {
  job = jobs[jobIndex]
  jobState = 'waiting'
  jobCaption()
}
function jobCaption() {
  const line = $('errand')
  line.textContent =
    jobState === 'done'
      ? job.item + ' delivered  +150'
      : jobState === 'carrying'
      ? 'Take ' + job.item.toLowerCase() + ' to ' + (jobIndex === 2 ? '' : 'the ') + job.place
      : 'Bonus  +150  ·  ' + job.item + ' to ' + job.place
  line.style.color = jobState === 'done' ? '#82f6ce' : '#bddfff'
}
function jobGoal(x, y) {
  if (jobState === 'waiting' && dist(x - job.x, y - job.y + 9) < 15) return { x: job.x, y: job.y }
  if (
    jobState === 'carrying' &&
    Math.abs(x - job.dx) < (jobIndex === 2 ? 11 : 24) &&
    y >= job.top - 9 &&
    y <= 95
  )
    return { x: job.dx, y: job.dy }
}
function checkJob(x, y) {
  if (jobState === 'waiting' && dist(x - job.x, y - job.y) < 15) {
    jobState = 'carrying'
    jobCaption()
    burst(x, y - 8, '#53edcb')
    fx(690, 1500, 0.21)
    say(
      [
        'That belongs on the big tree!',
        'Our snowman would like his nose back.',
        'Is that cocoa? Bring it here before it freezes.',
      ][jobIndex],
      2.2
    )
  } else if (jobState === 'carrying' && dist(x - job.dx, y - job.dy) < 20) {
    jobState = 'done'
    jobCaption()
    tips += reward
    counters()
    burst(job.dx, [16, 55, 64][jobIndex], gold, 28)
    floater(job.dx, 76, 'cash', reward)
    fx(820, 1350, 0.23)
    fx(1200, 2200, 0.23, 0.14, 0.04)
    say(job.remark)
  }
}
function finishJob() {
  const hadHat = stamps === 7,
    done = jobState === 'done'
  if (done) stamps |= 1 << jobIndex
  jobIndex = (jobIndex + 1) % jobs.length
  try {
    localStorage.setItem(jobSave, JSON.stringify({ next: jobIndex, stamps }))
  } catch {}
  const count = jobs.filter((j, i) => stamps & (1 << i)).length
  const note =
    stamps === 7
      ? hadHat
        ? 'All 3 stamps collected'
        : 'Santa hat unlocked!'
      : count + '/3 stamps for a Santa hat'
  return (
    '<p>' +
    (done ? '<strong>' + job.item + ' +150</strong>' : 'Errand skipped') +
    ' &nbsp;·&nbsp; ' +
    note +
    '</p>'
  )
}
function itemIcon(i, x, y) {
  if (i === 0) star(x, y)
  if (i === 1) {
    for (let j = 0; j < 9; j++) {
      const h = round(j * 0.31)
      r(x - 5 + j, y + 4 - j - h, 2, h * 2 + 2, '#903844')
      r(x - 5 + j, y + 4 - j - h, 1, h * 2 + 1, j % 3 ? '#ff7c24' : '#ffb338')
    }
    line(x + 3, y - 4, x + 4, y - 8, '#1cac67', 2)
    line(x + 3, y - 4, x + 7, y - 4, '#19765e', 2)
    line(x + 4, y - 4, x + 7, y - 7, '#7deb77', 2)
  }
  if (i === 2) {
    box(x + 2, y - 3, 6, 7, '#fff3ce')
    r(x + 3, y - 1, 3, 3, ink)
    box(x - 5, y - 4, 10, 10, '#ae2446', 2)
    box(x - 5, y - 4, 10, 8, '#f4454b', 2)
    box(x - 5, y - 5, 10, 4, white)
    r(x - 4, y - 4, 8, 2, '#773f32')
    r(x - 2, y - 5, 2, 2, white)
    shine(x, y + 1, white, 1)
    for (let j = 0; j < 3; j++) dot(x + 1 + round(sin(t * 6 + j)), y - 6 - j, white)
  }
}
function drawErrand() {
  if (jobIndex !== 0 || jobState === 'done') {
    glow(73, 15, 18, '#ffbe46', 0.7)
    star(73, 15)
  }
  if (jobIndex !== 1 || jobState === 'done')
    for (let i = 0; i < 7; i++) r(339 - i, 55, 1, i < 4 ? 3 : 2, '#ff7924')
  if (jobIndex === 2 && jobState === 'done') itemIcon(2, 169, 77)
  if (jobState === 'done' || mode === 'finish' || mode === 'won') return
  const ready = jobState === 'waiting',
    x = ready ? job.x : job.dx,
    y = ready ? job.y : job.dy
  const b = round(2 * sin(t * 4))
  if (ready) {
    oval(x, y, 10, 2, '#789ada99')
    glow(x, y - 12, 21, '#ffdf63', 0.72)
    oval(x, y - 12 + b, 11, 11, ink)
    oval(x, y - 12 + b, 10, 10, gold)
    oval(x, y - 12 + b, 8, 8, '#383063')
    itemIcon(jobIndex, x, y - 12 + b)
    shine(x + 11, y - 20 + b, white, 2)
    shine(x - 12, y - 8 - b, '#ffb124', 2)
  } else {
    glow(x, y, 23, '#ffdc44', 0.7)
    for (let i = -1; i <= 1; i += 2) shine(x + i * 13, y + b, gold, 3)
    for (let j = 0; j < 7; j++) {
      r(x - 7 + j, y + 1 + b + j, 15 - 2 * j, 3, ink)
      r(x - 6 + j, y + 1 + b + j, 13 - 2 * j, 2, gold)
    }
    itemIcon(jobIndex, x, y - 6 + b)
  }
}
function hat(x, y) {
  box(x - 5, y - 6, 10, 6, wine)
  box(x - 4, y - 8, 9, 6, wine)
  r(x - 4, y - 5, 8, 4, '#f23943')
  r(x - 3, y - 7, 7, 4, '#f23943')
  r(x - 3, y - 6, 2, 3, '#ff7356')
  r(x + 3, y - 7, 4, 3, '#c82743')
  box(x + 5, y - 7, 5, 5, ink)
  box(x + 5, y - 7, 4, 4, white)
  box(x - 6, y - 2, 12, 5, ink)
  box(x - 5, y - 2, 10, 4, '#b3dfff')
  r(x - 5, y - 1, 10, 2, white)
}

// Decoding the bundled track after a gesture also works when opened via file://.
let musicEnabled = true,
  musicVolume = 100,
  musicBus,
  theme,
  decoding = false
try {
  musicEnabled = localStorage.getItem('snowTaxiMusic') !== 'off'
  const savedVolume = Number(localStorage.getItem('snowTaxiVolume'))
  if (savedVolume > 0 && savedVolume <= 100) musicVolume = savedVolume
  muted = localStorage.getItem('snowTaxiMute') === 'yes'
} catch {}
function mixMusic() {
  if (!musicBus) return
  const live = musicEnabled && !muted && !document.hidden && mode !== 'paused'
  const level = !live
    ? 0
    : (musicVolume / 100) * (mode === 'finish' || mode === 'won' ? 0.16 : 0.31)
  const now = sound.currentTime
  musicBus.gain.cancelScheduledValues(now)
  musicBus.gain.setTargetAtTime(level, now, live ? 0.14 : 0.025)
}
function startMusic() {
  if (!musicEnabled || !sound || theme || decoding || muted) return
  decoding = true
  const data = Uint8Array.from(atob('MUSIC_HERE'), (c) => c.charCodeAt(0))
  sound
    .decodeAudioData(data.buffer)
    .then((buffer) => {
      theme = sound.createBufferSource()
      theme.buffer = buffer
      theme.loop = true
      musicBus = sound.createGain()
      musicBus.gain.value = 0
      theme.connect(musicBus).connect(sound.destination)
      mixMusic()
      theme.start()
    })
    .catch(() => {
      decoding = false
      musicEnabled = false
      controlsArt()
    })
}
function audioControls() {
  try {
    localStorage.setItem('snowTaxiMusic', musicEnabled ? 'on' : 'off')
    localStorage.setItem('snowTaxiVolume', String(musicVolume))
    localStorage.setItem('snowTaxiMute', muted ? 'yes' : 'no')
  } catch {}
  unlock()
  mixMusic()
  controlsArt()
}
function showVolume(open) {
  $('volumePanel').hidden = !open
  $('levels').setAttribute('aria-expanded', String(open))
  if (open) $('volume').focus({ preventScroll: true })
}
function updateVolumeDisplay() {
  const level = musicEnabled ? musicVolume : 0
  $('volume').value = level
  $('volume').setAttribute('aria-valuetext', level + '%')
  $('volume').style.setProperty('--level', level + '%')
  $('percent').textContent = level + '%'
}

// One passing flurry at most. Its special snowball never detaches a sleigh.
let squall,
  due,
  slush = 0,
  wind = 0
function resetWeather() {
  squall = null
  wind = slush = 0
  due = initial ? 5.5 : Math.random() < 0.64 ? 5 + Math.random() * 3 : Infinity
}
function weather(dt) {
  slush = max(0, slush - dt)
  if (!squall && elapsed >= due) {
    const dir = player.x < W / 2 ? -1 : 1
    squall = {
      dir,
      x: dir > 0 ? -14 : W + 14,
      y: round((balls[0].y + balls[1].y) / 2),
      delay: 1.65,
      age: 0,
      spent: false,
    }
    say('Snow cat! Dash through it for 50 coins.', 2.2)
    fx(490, 260, 0.36, 0, 0.04, 'triangle')
  }
  const s = squall
  if (!s) return
  s.age += dt
  s.delay -= dt
  wind = min(1, s.age * 1.3, max(0, 7.8 - s.age))
  if (!wind && s.age > 1) {
    squall = null
    due = Infinity
    return
  }
  if (s.spent || s.delay > 0) return
  s.x += dt * s.dir * 89
  if (s.x < -15 || s.x > W + 15) {
    s.spent = true
    return
  }
  if (dist(player.x - s.x, player.y - s.y + 4) > 17 || hurt > 0) return
  s.spent = true
  burst(s.x, s.y - 9, '#71f8ee', 22)
  if (dash > 0) {
    tips += 50
    counters()
    floater(min(W - 24, max(24, s.x)), s.y - 20, 'cash', 50)
    fx(850, 1850, 0.22)
    fx(1450, 2300, 0.18, 0.11)
    say('Snow cat bonus! I’m putting that in writing.', 2.4)
  } else {
    slush = 0.55
    fx(390, 165, 0.22, 0, 0.05, 'triangle')
    say('A little slush. Everyone’s still aboard!', 2.2)
  }
}
function blowSnow() {
  if (!wind) return
  const d = squall.dir
  g.save()
  g.globalAlpha = wind
  r(0, 0, W, H, '#3647a93a')
  for (let j = 0; j < 145; j++) {
    let x = round((j * 137.51 + d * squall.age * (83 + (j % 5) * 16) + W * 5) % W)
    let y = round((j * 53.87 + squall.age * (25 + (j % 7) * 4) + 4 * sin(t * 3 + j)) % H)
    if (j % 18 === 0) {
      shine(x, y, '#f1fbff', 3)
      for (let i of [-1, 1]) for (let k of [-1, 1]) dot(x + i, y + k, white)
    } else {
      r(x, y, 1 + (j % 4), 1, '#ffffffa9')
      if (j % 4 === 3) r(x - 3 * d, y - 1, 3, 1, '#ffffff72')
    }
  }
  g.restore()
}
function snowCat() {
  const s = squall
  if (!s || s.spent) return
  const d = s.dir
  if (s.delay > 0) {
    const x = d > 0 ? 13 : W - 13,
      y = s.y - 11 + round(sin(t * 12))
    box(x - 9, y - 9, 19, 19, ink, 4)
    box(x - 8, y - 8, 17, 17, '#cf3157', 3)
    r(x - 1, y - 6, 3, 7, white)
    r(x - 1, y + 3, 3, 3, gold)
    for (let i = 0; i < 4; i++) r(x + d * (11 + i), y - 3 + i, 1, 7 - 2 * i, ink)
    return
  }
  const x = round(s.x),
    y = s.y - 10 + round(sin(s.age * 13))
  shadow(x, s.y)
  for (let j = 0; j < 3; j++) r(x - d * (14 + j * 2) - 2, y - 4 + j * 4, 5, 1, '#4883c5')
  for (let a of [-1, 1]) {
    for (let i = 0; i < 9; i++) r(x + (a < 0 ? -10 : 9 - i), y - 13 + i, i + 2, 1, '#39436f')
    for (let i = 0; i < 6; i++)
      r(x + (a < 0 ? -9 : 9 - i), y - 11 + i, i + 1, 1, i < 2 ? white : '#ff94a0')
  }
  oval(x, y, 11, 10, '#39436f')
  oval(x, y, 10, 9, '#77c6e6')
  oval(x, y - 1, 10, 8, '#b9eaff')
  oval(x, y - 2, 9, 7, '#f5fcff')
  for (let a of [-1, 1]) {
    r(x + 4 * a - 1, y - 4, 2, 3, ink)
    r(x + 6 * a - 1, y, 3, 2, '#ff9da3')
  }
  r(x - 1, y - 1, 3, 1, wine)
  dot(x, y, ink)
  dot(x - 1, y + 1, ink)
  dot(x + 1, y + 1, ink)
  box(x - 8, y + 4, 17, 4, '#a32251')
  r(x - 7, y + 4, 15, 2, '#ff5267')
  r(x - 1, y + 4, 3, 3, gold)
  r(x - d * 10 - 3, y + 5, 6, 3, '#e03055')
  if (sin(t * 10) > 0.1) shine(x + 7, y - 8, gold, 2)
}

function fit() {
  const d = window.devicePixelRatio || 1,
    w = innerWidth,
    h = innerHeight
  let maxScale = min(w / 426, h / 239.9)
  let s = maxScale < 1 / d ? maxScale : Math.floor(maxScale * d) / d
  if (s < 1) s = maxScale
  const u = min(1.1 * s, max(0.68 * s, (h - 8 - 224 * s) / 51)),
    crop = max(0, Math.ceil((224 * s + 51 * u + 8 - h) * d) / d)
  const main = document.querySelector('main')
  main.style.width = W * s + 'px'
  main.style.setProperty('--u', u + 'px')
  $('frame').style.height = H * s - crop + 'px'
  const gameCanvas = document.querySelector('#mount canvas')
  if (gameCanvas) {
    gameCanvas.style.width = W * s + 'px'
    gameCanvas.style.height = H * s + 'px'
    gameCanvas.style.top = -max(0, crop - 19 * s) + 'px'
  }
  const prev = g
  target('night', Math.ceil(w / 2), Math.ceil(h / 2))
  $('night').style.width = '100%'
  $('night').style.height = '100%'
  for (let i = 0; i < (w * h) / 3600; i++) {
    let x = (Math.random() * w) / 2,
      y = (Math.random() * h) / 2
    if (i % 10 === 0) shine(x, y, '#5d70ad', i % 20 === 0 ? 2 : 1)
    else dot(x, y, pick(['#293765', '#525d94', '#a7aed7']))
  }
  g = prev
}
function target(id, w, h) {
  let c = $(id)
  if (c.tagName === 'BUTTON') c = c.firstElementChild
  c.width = w
  c.height = h
  g = c.getContext('2d')
  g.imageSmoothingEnabled = false
}
function cat(name, pose, x, y, mirror = false) {
  const img = images[name + '_' + pose]
  x = round(x)
  y = round(y)
  if (mirror) {
    g.save()
    g.translate(x, y)
    g.scale(-1, 1)
    g.drawImage(img, -14, -22)
    g.restore()
  } else g.drawImage(img, x - 14, y - 22)
}
function sleigh(x, y) {
  r(x - 9, y - 4, 18, 3, ink)
  r(x - 7, y - 3, 2, 3, gold)
  r(x + 5, y - 3, 2, 3, gold)
  r(x - 11, y, 22, 2, ink)
  r(x - 10, y, 20, 1, gold)
  box(x - 11, y - 9, 22, 7, ink)
  r(x - 10, y - 8, 20, 5, '#b02042')
  r(x - 10, y - 8, 20, 2, '#ff5744')
  r(x - 2, y - 8, 4, 4, '#ffcc46')
  r(x - 1, y - 7, 2, 2, white)
}
function uiArt() {
  target('logo', 30, 23)
  cat('shwimp', 'sit', 14, 16)
  sleigh(15, 21)
  r(25, 11, 2, 7, gold)
  r(25, 11, 4, 2, gold)
  r(28, 10, 2, 2, gold)
  r(3, 11, 3, 5, '#f54146')
  shine(26, 4, gold)
  shine(2, 6, white, 1)
  target('boss', 26, 23)
  cat('catherine', 'sit', 13, 22)
  target('face', 15, 15)
  r(1, 1, 3, 10, '#ffab60')
  r(11, 1, 3, 10, '#ffab60')
  box(1, 4, 13, 10, '#ffb978', 2)
  r(3, 3, 1, 2, '#ef6566')
  r(11, 3, 1, 2, '#ef6566')
  box(3, 10, 9, 4, '#ffefd4')
  r(4, 7, 1, 3, ink)
  r(10, 7, 1, 3, ink)
  r(7, 10, 1, 1, wine)
  r(7, 4, 1, 2, '#cf6249')
  r(5, 4, 1, 1, wine)
  r(9, 4, 1, 1, wine)
  target('coin', 15, 15)
  coin(7, 7)
  target('clock', 15, 15)
  r(5, 0, 5, 2, '#adc8ff')
  r(7, 2, 1, 2, white)
  r(12, 3, 2, 2, '#ff7063')
  oval(7, 8, 6, 6, '#84a9ec')
  oval(7, 8, 5, 5, '#e0f8ff')
  r(7, 4, 1, 5, ink)
  r(7, 8, 4, 1, ink)
  target('arrows', 31, 7)
  for (let j = 0; j <= 2; j++)
    for (let i of [-1, 1]) {
      dot(1 + j, 3 + i * j, white)
      dot(11 + i * j, 1 + j, white)
      dot(19 + i * j, 5 - j, white)
      dot(29 - j, 3 + i * j, white)
    }
  r(1, 3, 6, 1, white)
  r(11, 1, 1, 6, white)
  r(19, 0, 1, 6, white)
  r(24, 3, 6, 1, white)
  controlsArt()
}
function coin(x, y) {
  oval(x, y, 6, 6, '#e37927')
  oval(x, y - 1, 6, 6, '#ffe55d')
  oval(x, y - 1, 4, 4, '#ed9332')
  oval(x, y, 4, 3, '#ffb633')
  r(x - 1, y - 3, 2, 5, '#fff98d')
  r(x - 4, y - 5, 4, 1, white)
  dot(x - 5, y - 4, white)
}
function controlsArt() {
  const old = g
  updateVolumeDisplay()
  target('music', 13, 13)
  const note = musicEnabled && !muted ? gold : '#9cabc9'
  r(3, 2, 2, 9, note)
  r(10, 1, 2, 9, note)
  r(3, 2, 6, 2, note)
  r(7, 1, 5, 2, note)
  box(0, 8, 5, 5, note)
  box(7, 7, 5, 5, note)
  if (!musicEnabled || muted) {
    line(0, 1, 11, 12, ink, 2)
    line(1, 0, 12, 11, '#ff796c', 2)
  }
  $('music').title = (musicEnabled && !muted ? 'Turn music off' : 'Turn music on') + ' (N)'
  $('music').setAttribute('aria-label', $('music').title)
  $('music').setAttribute('aria-pressed', String(musicEnabled && !muted))
  target('sound', 13, 13)
  for (let i = 0; i < 5; i++) r(2 + i, 5 - i, 1, 3 + i * 2, white)
  r(0, 4, 4, 5, white)
  if (muted) {
    line(8, 4, 12, 8, '#ff8774')
    line(8, 8, 12, 4, '#ff8774')
  } else {
    r(8, 4, 1, 5, white)
    r(11, 4, 1, 5, white)
    for (let i of [3, 9]) dot(10, i, white)
  }
  target('pause', 13, 13)
  if (mode === 'paused')
    for (let i = 0; i < 9; i++)
      r(3 + i, 1 + Math.floor(i * 0.6), 1, 11 - 2 * Math.floor(i * 0.6), white)
  else {
    r(2, 1, 3, 11, white)
    r(8, 1, 3, 11, white)
  }
  $('sound').title = (muted ? 'Unmute' : 'Mute') + ' sounds (M)'
  $('sound').setAttribute('aria-label', $('sound').title)
  $('pause').title = mode === 'paused' ? 'Resume (P)' : 'Pause and how to play (P)'
  $('pause').setAttribute('aria-label', $('pause').title)
  g = old
}
function unlock() {
  if (muted) return
  try {
    sound ??= new AudioContext()
    if (sound.state !== 'running') sound.resume()
    startMusic()
  } catch {}
}
function fx(freq, end, dur = 0.13, delay = 0, vol = 0.065, wave = 'sine') {
  if (!sound || muted) return
  let a = sound.currentTime + delay,
    o = sound.createOscillator(),
    v = sound.createGain()
  o.type = wave
  o.frequency.setValueAtTime(freq, a)
  o.frequency.exponentialRampToValueAtTime(end, a + dur)
  v.gain.setValueAtTime(0.0001, a)
  v.gain.exponentialRampToValueAtTime(vol, a + 0.012)
  v.gain.exponentialRampToValueAtTime(0.0001, a + dur)
  o.connect(v).connect(sound.destination)
  o.start(a)
  o.stop(a + dur + 0.02)
}
function say(msg, seconds = 3.5, who = 'Catherine') {
  $('say').textContent = msg
  $('who').textContent = who
  speech = seconds
}
function tip() {
  if (!elapsed) say('Pick up all 8 cats and bring them to the lodge!', Infinity)
  else if (!queue.length) say('Dash through snowballs to keep your riders safe!', Infinity)
  else if (queue.length + home.length === 8)
    say('That’s everyone! Bring them to the red mat.', Infinity)
  else say('Longer trains earn more. Watch the snowballs!', Infinity)
}
function clockString(s) {
  return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
}
function counters() {
  $('time').textContent = clockString(elapsed)
  $('saved').textContent = home.length + ' / 8'
  $('tips').textContent = String(tips).padStart(3, '0')
}
function restart() {
  mode = 'ready'
  player = { x: 208, y: 152, dx: 0, dy: -1 }
  queue = []
  home = []
  effects = []
  trail = []
  walk = 0
  lastStep = 0
  facing = 'd'
  const mix = [...cats]
  if (!initial) Phaser.Utils.Array.Shuffle(mix)
  waiting = pads.map(([x, y], i) => ({
    name: mix[i],
    x: x + (initial ? 0 : round(Math.random() * 14 - 7)),
    y: y + (initial ? 0 : round(Math.random() * 10 - 5)),
    cool: 0,
  }))
  balls = [
    { y: 116, delay: 1.5, dir: 1, speed: 65 },
    { y: 164, delay: 3.1, dir: -1, speed: 71 },
  ]
  if (!initial) {
    for (let b of balls) {
      b.dir *= pick([-1, 1])
      b.speed += round(Math.random() * 20)
      b.y += round(Math.random() * 16 - 8)
    }
  }
  beginJob()
  resetWeather()
  mixMusic()
  initial = false
  elapsed = tips = streak = smashes = dash = cool = hurt = freeze = finish = 0
  clearInput()
  counters()
  tip()
  controlsArt()
  $('overlay').hidden = true
}
function burst(x, y, c = gold, n = 12) {
  for (let j = 0; j < n; j++) {
    let a = Math.random() * 6.28,
      k = 15 + Math.random() * 40
    effects.push({
      x,
      y,
      vx: sin(a) * k,
      vy: cos(a) * k - 23,
      c: pick([c, c, white]),
      life: 0.35 + Math.random() * 0.35,
      type: 'spark',
    })
  }
}
function floater(x, y, type, value) {
  effects.push({ x, y, vx: 0, vy: -21, life: 1, type, value })
}
function win() {
  mode = 'finish'
  finish = 1.15
  squall = null
  wind = 0
  clearInput()
  mixMusic()
  const jobResult = finishJob()
  let bonus = max(0, 450 - Math.floor(elapsed * 10))
  tips += bonus
  counters()
  let best = 0
  try {
    best = Number(localStorage.getItem('shwimpSnowTaxi1')) || 0
    if (tips > best) localStorage.setItem('shwimpSnowTaxi1', tips)
  } catch {}
  say('I kept the good mug for you, little sister.', Infinity)
  const prev = g
  target('party', 176, 26)
  home.forEach((name, i) => cat(name, 'sit', 11 + i * 22, 24))
  g = prev
  $('heading').textContent = 'All paws aboard!'
  $('summary').innerHTML =
    '<p>8 cats home in <strong>' +
    clockString(elapsed) +
    '</strong> &nbsp;·&nbsp; Longest train <strong>' +
    streak +
    '</strong></p><p>Fares &amp; tips <strong>' +
    (tips - bonus - (jobState === 'done' ? reward : 0)) +
    '</strong> &nbsp;+&nbsp; Speed bonus <strong>' +
    bonus +
    '</strong></p>' +
    jobResult +
    '<p><strong>' +
    tips +
    ' coins</strong> &nbsp;·&nbsp; ' +
    (tips > best ? 'New best!' : 'Best ' + best) +
    '</p>'
  $('resume').firstChild.textContent = 'Play again'
  $('restart').hidden = true
  run.finish({ coins: tips, time: Math.round(elapsed * 1000) })
  // Laid out now but not seen until the cheering is over, so the scores are in by then.
  const panel = document.querySelector('.panel')
  panel.classList.add('won')
  $('overlay').classList.add('later')
  $('overlay').hidden = false
  panel.scrollTop = 0
  for (let j = 0; j < 8; j++) {
    fx(900 + 70 * j, 1600 + 80 * j, 0.21, j * 0.07, 0.035)
    burst(82 + 36 * j, 105 + sin(j) * 30, bulbs[j % 5], 20)
  }
}
function pause() {
  if (mode === 'paused') {
    mode = beforePause
    unlock()
    mixMusic()
    $('overlay').hidden = true
    controlsArt()
    return
  }
  if (mode !== 'play' && mode !== 'ready') return
  beforePause = mode
  mode = 'paused'
  clearInput()
  controlsArt()
  mixMusic()
  const prev = g
  target('party', 176, 26)
  cat('shwimp', 'sit', 75, 24)
  cat('catherine', 'purr', 101, 24)
  g = prev
  $('heading').textContent = 'Taxi break'
  $('summary').innerHTML =
    '<p>Walk into cats to pick them up. Bring them to the <strong>red mat</strong> at the lodge. Longer trains earn more!</p><p>Snowballs cost a rider. <strong>Dash</strong> through them for coins! The snow cat only slows you down. Dash through it for <strong>50</strong>.</p><p><strong>Optional</strong> · ' +
    job.item +
    ' to ' +
    job.place +
    ' for 150 coins. Finish all 3 errands across runs for a Santa hat!</p><p>Arrows, WASD or tap to move. Space to dash.</p>'
  $('resume').firstChild.textContent = 'Resume'
  $('restart').hidden = false
  document.querySelector('.panel').classList.remove('won')
  $('overlay').hidden = false
}
function clearInput() {
  keys.clear()
  held = false
  goal = null
}
function go() {
  if (mode === 'ready') {
    mode = 'play'
    run = scores.start()
    say(
      pick([
        'My sister invented public transportation.',
        'A taxi with no engine. Very on budget.',
        'No, Shwimp. We cannot charge by the paw.',
      ]),
      2.7
    )
  }
}
function boost() {
  if ((mode !== 'play' && mode !== 'ready') || cool > 0 || freeze > 0) return
  go()
  dash = 0.19
  cool = 1.32
  fx(260, 1020, 0.17, 0, 0.038, 'triangle')
}
function input() {
  let dx =
    Number(keys.has('ArrowRight') || keys.has('KeyD')) -
    Number(keys.has('ArrowLeft') || keys.has('KeyA'))
  let dy =
    Number(keys.has('ArrowDown') || keys.has('KeyS')) -
    Number(keys.has('ArrowUp') || keys.has('KeyW'))
  if (dx || dy) goal = null
  else if (goal) {
    dx = goal.x - player.x
    dy = goal.y - player.y
    if (dist(dx, dy) < 2.2) {
      if (!held) goal = null
      dx = dy = 0
    }
  }
  return [dx, dy]
}
function listen() {
  $('pause').onclick = pause
  $('restart').onclick = restart
  $('resume').onclick = () => (mode === 'won' ? restart() : pause())
  $('sound').onclick = () => {
    muted = !muted
    audioControls()
    fx(680, 1040)
  }
  $('music').onclick = () => {
    musicEnabled = muted || !musicEnabled
    muted = false
    audioControls()
  }
  for (const b of document.querySelectorAll('.boards button'))
    b.onclick = (e) => {
      showBoard(b.dataset.board)
      if (e.detail) b.blur() // clicked rather than pressed, so Enter still means another shift
    }
  $('levels').onclick = () => showVolume($('volumePanel').hidden)
  $('volume').oninput = (e) => {
    const level = e.target.valueAsNumber
    // Keep the previous nonzero setting so the note button can restore it.
    musicEnabled = level > 0
    if (musicEnabled) musicVolume = level
    audioControls()
  }
  function closeOutside(e) {
    if (!$('volumePanel').hidden && !$('mixer').contains(e.target)) showVolume(false)
  }
  document.addEventListener('pointerdown', closeOutside, true)
  document.addEventListener('focusin', closeOutside)
  document.addEventListener('visibilitychange', mixMusic)
  $('touch').onpointerdown = (e) => {
    e.preventDefault()
    unlock()
    boost()
  }
  window.addEventListener('keydown', (e) => {
    const k = e.code
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (!$('volumePanel').hidden) {
      if (k === 'Escape' || (k === 'Enter' && e.target === $('volume'))) {
        e.preventDefault()
        showVolume(false)
        $('levels').focus()
        return
      }
      if (e.target === $('volume') && /^(Arrow|Home|End|Page)/.test(k)) return
      if (/^(Key[WASDP]|Space)$/.test(k)) showVolume(false)
    }
    if (k === 'Space' && e.target.closest('#mixer button') && e.target.matches(':focus-visible'))
      return
    if (/^(Enter|Space)$/.test(k) && e.target.matches('.boards button:focus-visible')) return
    if (k === 'Enter' && document.activeElement.matches('button:focus-visible') && mode !== 'won')
      return
    if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(k)) e.preventDefault()
    if (e.repeat) return
    if (k !== 'KeyM' && k !== 'KeyN') unlock()
    if (k === 'KeyN') $('music').click()
    else if (k === 'KeyM') $('sound').click()
    else if (k === 'Escape' || k === 'KeyP') pause()
    else if (mode === 'won' && ['Enter', 'Space', 'KeyR'].includes(k)) {
      e.preventDefault() // or Enter would also click the button it is on, which pauses the new shift
      restart()
    } else if (mode === 'paused' && k === 'Enter') pause()
    else if (mode === 'paused' && k === 'KeyR') restart()
    else if (k === 'Space') boost()
    else if (
      (mode === 'play' || mode === 'ready') &&
      /^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(k)
    ) {
      keys.add(k)
      go()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => {
    clearInput()
    if (mode === 'play') pause()
  })
  const area = $('mount')
  function aim(e) {
    const bounds = area.firstChild.getBoundingClientRect(),
      x = ((e.clientX - bounds.left) * W) / bounds.width,
      y = ((e.clientY - bounds.top) * H) / bounds.height
    let hit = waiting.find((k) => dist(k.x - x, k.y - 10 - y) < 16)
    const errand = jobGoal(x, y)
    if (errand) goal = errand
    else if (hit) goal = { x: hit.x, y: hit.y }
    else if (Math.abs(x - 208) < 57 && y < 82) goal = { x: 208, y: 81 }
    else goal = { x: min(397, max(19, x)), y: min(199, max(81, y + 5)) }
  }
  area.onpointerdown = (e) => {
    if (mode !== 'ready' && mode !== 'play') return
    unlock()
    go()
    held = true
    area.setPointerCapture(e.pointerId)
    aim(e)
  }
  area.onpointermove = (e) => {
    if (held) aim(e)
  }
  area.onpointerup = () => (held = false)
  area.onpointercancel = () => {
    held = false
    goal = null
  }
  window.addEventListener('resize', fit)
}
function gather(k) {
  queue.push(k)
  waiting.splice(waiting.indexOf(k), 1)
  burst(k.x, k.y - 10)
  floater(k.x, k.y - 21, 'heart')
  fx(540 + queue.length * 43, 1220, 0.14)
  fx(1070, 1480, 0.14, 0.09, 0.04)
  let name = k.name[0].toUpperCase() + k.name.slice(1)
  if (queue.length + home.length === 8) tip()
  else if (queue.length === 1) say(name + ' aboard! Stop on the red mat or pick up more.')
  else say(name + ' aboard! ' + queue.length + ' riders worth ' + fare() + ' coins.', 2.4)
}
function fare() {
  let n = queue.length
  return n * 100 + 15 * n * (n - 1)
}
function unload() {
  let amount = fare()
  tips += amount
  streak = max(streak, queue.length)
  queue.forEach((k, i) => {
    home.push(k.name)
    burst(k.x, k.y - 9, '#ff9191')
    fx(750 + i * 40, 1150 + i * 90, 0.18, 0.06 * i, 0.035)
  })
  queue = []
  counters()
  burst(208, 85, gold, 22)
  floater(208, 70, 'cash', amount)
  if (home.length === 8) win()
  else
    say(
      '+' +
        amount +
        ' coins. ' +
        (8 - home.length) +
        (8 - home.length === 1 ? ' more cat' : ' more cats') +
        ' to go, Shwimp!',
      2.6
    )
}
function roll(b, dt) {
  b.delay -= dt
  if (b.delay > 0) {
    b.x = b.dir > 0 ? -9 : 425
    return
  }
  b.x += b.dir * b.speed * dt
  if (b.x > 427 || b.x < -11) {
    b.delay = 1.3
    b.dir *= -1
    return
  }
  if (hurt > 0 || dist(player.x - b.x, player.y - 5 - (b.y - 7)) > 16) return
  burst(b.x, b.y - 6, '#8abaff', 20)
  b.delay = 2
  if (dash > 0) {
    if (++smashes <= 3) {
      tips += 25
      counters()
      floater(player.x, player.y - 18, 'cash', 25)
    }
    fx(1200, 2000)
    return
  }
  hurt = 1.4
  freeze = 0.32
  fx(280, 65, 0.28, 0, 0.08, 'triangle')
  if (queue.length) {
    let last = queue.pop()
    last.cool = 1.2
    last.x = min(393, max(23, last.x))
    last.y = min(198, max(94, last.y))
    waiting.push(last)
    burst(last.x, last.y - 10, '#ff6060')
    say('Rider down! Circle back to pick them up.', 2.1)
  } else say('Oof. Dash through snowballs to break them!', 2.2)
}
function drive(dt) {
  elapsed += dt
  if (speech > 0 && (speech -= dt) <= 0) tip()
  const p = player
  cool = max(0, cool - dt)
  hurt = max(0, hurt - dt)
  freeze = max(0, freeze - dt)
  let [dx, dy] = input(),
    len = dist(dx, dy)
  if (len) {
    p.dx = dx / len
    p.dy = dy / len
  }
  const speed = (len || dash > 0) && !freeze ? (dash > 0 ? 236 : slush > 0 ? 48 : 75) : 0
  const step = min(speed * dt, goal && len && dash <= 0 ? len : Infinity)
  let x = min(397, max(19, p.x + p.dx * step)),
    y = min(199, max(81, p.y + p.dy * step))
  // Skirt the bases of the lampposts.
  for (let [a, b] of [
    [112, 142],
    [254, 148],
  ]) {
    let d = dist(x - a, y - b)
    if (d < 8 && d > 0) {
      let angle = Math.atan2(y - b, x - a)
      if (goal) {
        if (dist(goal.x - a, goal.y - b) < 8) goal = null
        else angle += (step / 9) * (sin(Math.atan2(goal.y - b, goal.x - a) - angle) < 0 ? -1 : 1)
      }
      x = a + 8 * cos(angle)
      y = b + 8 * sin(angle)
    }
  }
  const moved = dist(x - p.x, y - p.y)
  if (moved > 0.01) {
    walk += moved
    facing = Math.abs(p.dx) > 0.5 ? 's' : p.dy > 0 ? 'd' : 'u'
    if (walk - lastStep > 7) {
      lastStep = walk
      effects.push({
        x: p.x + (round(walk / 7) % 2 ? 2 : -2),
        y: p.y,
        life: 2.6,
        type: 'paw',
        vx: 0,
        vy: 0,
      })
    }
    if (dash > 0) burst(p.x, p.y - 3, '#a4e6ff', 2)
    for (let j = 0; j < moved; j += 1)
      trail.unshift({
        x: p.x + ((x - p.x) * j) / moved,
        y: p.y + ((y - p.y) * j) / moved,
        d: walk - moved + j,
      })
    if (trail.length > 500) trail.length = 440
    p.x = x
    p.y = y
  }
  p.moving = moved > 0.01
  for (let k of waiting.slice()) {
    k.cool -= dt
    if (k.cool <= 0 && dist(x - k.x, y - k.y) < 17) gather(k)
  }
  checkJob(x, y)
  let index = 0
  queue.forEach((k, i) => {
    while (index < trail.length - 1 && walk - trail[index].d < 22 * (i + 1)) index++
    let dest = trail[index] || p,
      d = dist(dest.x - k.x, dest.y - k.y)
    let f = min(1, dt * max(13, 260 / max(1, d)))
    k.x += (dest.x - k.x) * f
    k.y += (dest.y - k.y) * f
  })
  if (queue.length && Math.abs(x - 208) < 18 && y <= 94) unload()
  if (mode === 'play') {
    weather(dt)
    for (let b of balls) roll(b, dt)
  }
  dash = max(0, dash - dt)
  if ($('time').textContent !== clockString(elapsed)) $('time').textContent = clockString(elapsed)
}
function heart(x, y) {
  for (let j = 0; j < 7; j++) {
    let h = [2, 4, 4, 3, 2, 1, 0][j]
    r(x - h - 1, y + j - 1, 2 * h + 3, 3, wine)
  }
  for (let j = 0; j < 7; j++) {
    let h = [2, 4, 4, 3, 2, 1, 0][j]
    r(x - h, y + j, 2 * h + 1, 1, '#ff5061')
  }
  dot(x, y, wine)
  r(x - 3, y + 1, 2, 1, white)
}
function shadow(x, y) {
  oval(x + 1, y, 11, 3, '#41539c52')
  oval(x, y, 7, 2, '#374e9c45')
}
function drawCat(k) {
  let x = round(k.x),
    y = round(k.y),
    i = cats.indexOf(k.name)
  shadow(x, y)
  if (k.cool > 0 && sin(t * 20) < 0) g.globalAlpha = 0.55
  let blink = (t + 0.47 * i) % 4 < 0.19
  cat(k.name, blink ? 'purr' : 'sit', x, y)
  g.globalAlpha = 1
  const b = y - 25 + round(sin(3 * t + i))
  box(x - 5, b - 5, 11, 9, '#4a3558', 2)
  r(x - 1, b + 4, 3, 1, ink)
  dot(x, b + 5, ink)
  box(x - 4, b - 4, 9, 7, '#fffbe6', 2)
  r(x - 1, b + 3, 3, 1, '#fffbe6')
  r(x - 2, b - 2, 5, 3, '#ee812e')
  r(x - 1, b - 3, 3, 5, '#ffb12b')
  dot(x - 1, b - 2, white)
}
function drawShwimp() {
  const x = round(player.x),
    y = round(player.y),
    flip = facing === 's' && player.dx > 0
  const pose = player.moving ? facing + [0, 1, 0, 2][Math.floor(walk / 6) % 4] : facing + '0'
  shadow(x, y)
  if (hurt && sin(t * 26) < 0) g.globalAlpha = 0.48
  let v = flip ? -1 : 1
  let sy = y - 6 + round(sin(t * 8))
  line(x + 3 * v, y - 9, x + 12 * v, sy, wine, 3)
  line(x + 3 * v, y - 10, x + 12 * v, sy - 1, '#f53e47', 3)
  r(x + 10 * v, sy - 1, 1, 3, gold)
  cat('shwimp', pose, x, y, flip)
  if (stamps === 7)
    hat(
      facing === 's' ? x - 5 * v : x,
      y - (facing === 's' ? 16 : 15) + (pose.endsWith('0') ? 0 : 1)
    )
  if (facing === 'd') {
    r(x - 6, y - 7, 11, 2, '#cf223d')
    r(x - 5, y - 7, 8, 1, '#ff5446')
    r(x - 2, y - 6, 3, 2, gold)
  }
  g.globalAlpha = 1
  let b = y - (stamps === 7 ? 32 : 26) + round(sin(t * 4))
  if (mode === 'ready') {
    box(x - 14, b - 10, 29, 13, ink, 3)
    box(x - 13, b - 9, 27, 11, '#b42e48', 2)
    box(x - 13, b - 9, 27, 10, '#e64245', 2)
    const letters = [
      [17, 17, 10, 4, 4, 4, 4],
      [14, 17, 17, 17, 17, 17, 14],
      [17, 17, 17, 17, 17, 17, 14],
    ]
    letters.forEach((rows, i) =>
      rows.forEach((bits, j) => {
        for (let k = 0; k < 5; k++)
          if (bits & (16 >> k)) r(x - 10 + i * 7 + k, b - 8 + j, 2, 1, white)
      })
    )
    b += 4
  }
  for (let j = 0; j <= 5; j++) r(x - 5 + j, b + j, 11 - j * 2, 1, ink)
  for (let j = 0; j <= 3; j++) r(x - 3 + j, b + j + 1, 7 - j * 2, 1, gold)
}
function label(txt, x, y, col) {
  g.font = '14px Jersey'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = col
  g.fillText(txt, x, y)
}
function drawBall(b) {
  if (b.delay > 1) return
  if (b.delay > 0) {
    let x = b.dir > 0 ? 10 : W - 10
    if (sin(b.delay * 22) > 0) {
      box(x - 6, b.y - 15, 13, 16, wine, 3)
      r(x - 1, b.y - 13, 3, 7, gold)
      r(x - 1, b.y - 4, 3, 3, gold)
    }
    return
  }
  let x = round(b.x),
    y = b.y - 7
  shadow(x, y + 8)
  for (let k = 0; k < 3; k++) r(x - b.dir * (12 + k * 2) - 2, y - 4 + k * 4, 5, 1, '#8a99d9')
  oval(x, y, 9, 9, '#554d90')
  oval(x, y, 8, 8, '#79a6eb')
  oval(x - 1, y - 1, 7, 7, '#c3eaff')
  oval(x - 2, y - 3, 5, 5, '#ffffff')
  for (let i = 0; i < 4; i++) {
    let a = x / 9 + i * 1.571
    r(x + cos(a) * 5 - 1, y + sin(a) * 5, 2, 2, '#98bbea')
  }
}
function render(dt) {
  t += dt
  if (mode === 'play') drive(dt)
  if (mode === 'finish' && (finish -= dt) <= 0) {
    mode = 'won'
    $('overlay').classList.remove('later')
  }
  g.drawImage(world, 0, 0)
  blowSnow()
  for (let [x, y, i] of stars) if (sin(t * 2 + i) > 0.88) shine(x, y, white)
  for (let i = 0; i < 4; i++) {
    let j = (t * 7 + i * 5) % 20
    oval(round(247 + sin(j * 0.4)), round(4 - j), 3 + Math.floor(j / 4), 3, '#f6faff88')
  }
  for (let [x, y, c] of lights) {
    let s = 0.5 + 0.5 * sin(t * 3 + x * 2)
    glow(x, y, 8, c, 0.25 + 0.4 * s)
    if (s > 0.85) shine(x, y, c, 1)
  }
  for (let e of effects) {
    e.life -= dt
    e.x += e.vx * dt
    e.y += e.vy * dt
    if (e.type === 'paw') {
      g.globalAlpha = min(0.5, e.life / 3)
      r(e.x, e.y, 2, 2, '#879bd1')
      dot(e.x - 1, e.y - 1, '#7893d6')
      dot(e.x + 2, e.y - 1, '#7893d6')
      g.globalAlpha = 1
    }
  }
  effects = effects.filter((e) => e.life > 0)
  if (queue.length) {
    glow(208, 81, 26, '#ffbf35', 0.55)
    shine(194, 81 + sin(t * 5) * 4, gold, 3)
    shine(222, 81 - sin(t * 5) * 4, gold, 3)
  }
  shadow(184, 82)
  cat('catherine', mode === 'won' || mode === 'finish' || t % 5 < 0.22 ? 'purr' : 'sit', 184, 82)
  drawErrand()
  for (let k of waiting) drawCat(k)
  let prev = player
  for (let k of queue) {
    line(round(prev.x), round(prev.y - 2), round(k.x), round(k.y - 2), wine, 2)
    line(round(prev.x), round(prev.y - 2), round(k.x), round(k.y - 2), gold)
    prev = k
  }
  for (let i = queue.length - 1; i >= 0; i--) {
    let k = queue[i],
      x = round(k.x),
      y = round(k.y)
    shadow(x, y)
    cat(k.name, (t + i * 0.45) % 3 < 0.3 ? 'purr' : 'sit', x, y - 4)
    sleigh(x, y + 1)
  }
  drawShwimp()
  for (let b of balls) drawBall(b)
  snowCat()
  for (let e of effects) {
    if (e.type === 'spark') {
      e.vy += 90 * dt
      shine(e.x, e.y, e.c, e.life > 0.35 ? 2 : 1)
    }
    if (e.type === 'heart') heart(round(e.x), round(e.y))
    if (e.type === 'cash') {
      box(e.x - 21, e.y - 7, 42, 14, ink, 3)
      label('+' + e.value, round(e.x), round(e.y), gold)
    }
  }
  for (let p of snow) {
    p.y = (p.y + dt * p.speed) % H
    p.x = (p.x + W + dt * (sin(p.y / 19 + t) * 5 - 3)) % W
    r(p.x, p.y, p.s, p.s, p.s === 1 ? '#ffffffbd' : '#ffffffcb')
  }
  $('fill').style.height = (cool / 1.32) * 100 + '%'
  $('touch').style.opacity = cool ? 0.55 : 1
  field.refresh()
}
class Taxi extends Phaser.Scene {
  preload() {
    for (const [name, url] of Object.entries(atlas)) this.load.image(name, url)
  }
  create() {
    for (const name in atlas) images[name] = this.textures.get(name).getSourceImage()
    world = landscape()
    uiArt()
    snow = Array.from({ length: 113 }, () => ({
      x: rand() * W,
      y: rand() * H,
      s: rand() > 0.85 ? 2 : 1,
      speed: 10 + rand() * 20,
    }))
    field = this.textures.createCanvas('scene', W, H)
    this.add.image(0, 0, 'scene').setOrigin(0)
    g = field.context
    g.imageSmoothingEnabled = false
    restart()
    listen()
    fit()
  }
  update(time, delta) {
    if (mode !== 'paused') render(min(0.05, delta / 1000))
  }
}
document.fonts
  .load('14px Jersey')
  .then(
    () =>
      new Phaser.Game({
        type: Phaser.CANVAS,
        parent: 'mount',
        width: W,
        height: H,
        backgroundColor: '#23284e',
        scene: Taxi,
        pixelArt: true,
        roundPixels: true,
        audio: { noAudio: true },
        input: { mouse: false, touch: false, keyboard: false },
        banner: false,
      })
  )
