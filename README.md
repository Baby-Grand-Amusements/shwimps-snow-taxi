# Shwimp’s Snow Taxi

**[Play in your browser](https://baby-grand-amusements.github.io/shwimps-snow-taxi/)** · [Deployment status](https://github.com/dills122/shwimps-snow-taxi/actions/workflows/pages.yml)

Shwimp has eight customers, zero engines and one skeptical CEO. Her big sister Catherine is waiting at the lodge. Can you get everyone home in a single train of sleighs?

[![Shwimp in a snowy village, with eight cats waiting for rides and a lost star on the ice](docs/gameplay.png)](https://baby-grand-amusements.github.io/shwimps-snow-taxi/)

## Your first shift

Move up to a cat to hitch their sleigh. Take the train to the **red mat at the lodge** to drop everyone off. Make as many trips as you like. The clock starts when you move, and there’s no time limit.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Steer | WASD or arrows | Click or tap a destination, or drag |
| Dash | Space | Tap **Dash** on touchscreens |
| Pause, help or restart | P or Escape, then R to restart | Pause button |
| Adjust the music | N toggles music | Use the arrow beside the note for volume |
| Mute all audio | M | Speaker button |
| Another shift | Enter after a win | **Play again** |

A snowball knocks the last rider loose. Circle back when they stop blinking, or dash through the snowball to break it. If the wind picks up, watch for a **snow cat in a red scarf**. A bump slows you down briefly. Everyone keeps their seat.

## Holiday errands

Look for a glowing pickup each shift. Bring the star to the tree, the carrot to the snowman or hot cocoa to Catherine. Finish a shift with the errand complete to earn its stamp. Collect all three to unlock Shwimp’s Santa hat.

A completed shift rotates the errand even if you skip it. Restart mid-shift to try the same errand again. The game saves stamps, your best score and audio preferences in your browser when local storage is available.

## Chasing a high score

- Each passenger earns 100 coins plus 15 for each other cat on the same trip. All eight together earn **1,640 coins**.
- Each of the first three snowballs you smash pays 25 coins. Dashing through the snow cat pays 50.
- The optional errand pays 150 coins.
- Finish under 45 seconds for one extra coin per tenth of a second saved.

## High scores

Bring all eight cats home to land on two public scoreboards: **Coins** and **Fastest ride**, each for today, this week and all time. They appear beside your result.

- **A name is optional.** The game asks after your first win, never before you play. Choose **Skip** and the score stays on your device.
- **Everyone can see your name and scores**, so don't use your full name. **Change name** beside your result also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** Your own bests are always kept on your device. A ride that started online and couldn't be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a ride or posts a score. If you choose a name, the service stores that name, your best scores, and your rides from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Build and play offline

Use Node.js 22 and npm. From the repository root, run

```sh
npm ci --ignore-scripts
npm run check
```

Open **`dist/index.html`** in a browser. You can copy that single file to another computer. It includes the game, sprites, music, font and library notices. No server or account is needed. Only the public scoreboards need a connection.

Run `npm run build` after an edit. The `check` command also checks JavaScript syntax. For a quick playtest, pick up a rider, dash, change the music volume, deliver all eight cats and choose **Play again**.

| Path | What lives there |
| --- | --- |
| [src/game.js](src/game.js) | Phaser scene, controls, riders, scoring, weather and sound |
| [src/art.js](src/art.js) | Pixel scenery drawn on a 416 × 224 grid |
| [src/index.html](src/index.html) | Layout, controls and build placeholders |
| [assets](assets) | Cat frames and the soundtrack |
| [vendor](vendor) | A built copy of the scoreboard library |
| [scripts/build.mjs](scripts/build.mjs) | Standalone HTML builder |

The scoreboard library has its own repository. To update it, run `npm run build` there and copy `dist/shwimp-scores.js` to `vendor/`. That repository's browser tests also play this game.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) checks pull requests. Pushes to `main` build the game and publish only `dist/` to GitHub Pages. You can also run the workflow manually on `main`. For a fork, choose **GitHub Actions** as the source under **Settings → Pages**.

## Credits

- The cat sprites come from the [Shwimp Valley v1 collection](https://assets.shwimp.dev/shwimp-valley/v1/cats.gif), used with permission.
- **Sleighbells** is an original instrumental made with Sound and edited into a 40-second loop.
- [Phaser](https://phaser.io/) and [EventEmitter3](https://github.com/primus/eventemitter3) are distributed under the MIT license, and so is the scoreboard library, shwimp-scores. [Jersey 10](https://github.com/scfried/soft-type-jersey) uses the SIL Open Font License 1.1. Their license texts are included in the built HTML.

## License

The original game and build code in [src/](src/) and [scripts/](scripts/) is available under the [MIT License](LICENSE).

**Shwimp artwork and music are excluded.** The [asset notice](assets/NOTICE.md) covers the cat sprites, character designs, soundtrack and gameplay screenshot, including copies embedded in the standalone game. If you reuse the code, replace those assets or get permission from their rights holders.
