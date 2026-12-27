import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { Script } from 'node:vm'
import { fileURLToPath } from 'node:url'

const path = (name) => fileURLToPath(new URL('../' + name, import.meta.url))
const text = (name) => readFileSync(path(name), 'utf8')
const data = (name) => readFileSync(path(name)).toString('base64')

// Keep the release self-contained and only embed the poses the game uses.
const atlas = {}
function addCat(name, poses) {
  for (const pose of poses) {
    const id = name + '_' + pose
    atlas[id] = 'data:image/png;base64,' + data('assets/cats/' + id + '.png')
  }
}
addCat('shwimp', ['sit', 'd0', 'd1', 'd2', 'u0', 'u1', 'u2', 's0', 's1', 's2'])
for (const name of [
  'catherine',
  'biscuit',
  'mochi',
  'pickles',
  'beans',
  'waffles',
  'void',
  'reginald',
  'nugget',
]) {
  addCat(name, ['sit', 'purr'])
}

// A callback preserves dollar signs in inline JavaScript.
function inject(source, marker, content) {
  if (source.split(marker).length !== 2) throw new Error('Expected one placeholder for ' + marker)
  return source.replace(marker, () => content)
}

const font = 'node_modules/@fontsource/jersey-10/'
const phaser = 'node_modules/phaser/'
const game =
  text('vendor/shwimp-scores.js') +
  '\n;\n' +
  text('src/art.js') +
  '\n' +
  inject(text('src/game.js'), 'MUSIC_HERE', data('assets/Sleighbells.mp3'))
const notices = [
  text('assets/NOTICE.md'),
  'Shwimp’s Snow Taxi game and build code',
  text('LICENSE'),
  'Third-party notices',
  text(phaser + 'LICENSE.md'),
  text('node_modules/eventemitter3/LICENSE'),
  text(font + 'LICENSE'),
  'shwimp-scores',
  text('vendor/shwimp-scores.LICENSE.txt'),
].join('\n\n')
const embed = {
  FONT_HERE: data(font + 'files/jersey-10-latin-400-normal.woff2'),
  LICENSES_HERE: notices,
  LIB_HERE: text(phaser + 'dist/phaser.min.js'),
  CATS_HERE: JSON.stringify(atlas),
  GAME_HERE: game,
}
let html = text('src/index.html')
for (const [marker, value] of Object.entries(embed)) {
  html = inject(html, marker, value.replaceAll('</script', '<\\/script'))
}
for (const [, source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  new Script(source)
}
mkdirSync(path('dist'), { recursive: true })
writeFileSync(path('dist/index.html'), html)
console.log('Built dist/index.html with ' + Object.keys(atlas).length + ' sprite frames.')
