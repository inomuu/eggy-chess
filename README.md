# Eggy Chess

Three in a row, but with eggs in three sizes. A bigger egg can cover a smaller one, so no cell is ever quite safe.

**Play it:** https://inomuu.github.io/eggy-chess/

## How to play

1. Tap an egg size, then tap a cell.
2. Get three of your eggs in a row to win.
3. Use a bigger egg to cover a smaller one.

The RULES tab shows the special cases with pictures.

## Features

- Two players on one device, or play the computer on easy or hard
- TRAIN tab that marks the winning cells while you play both sides
- Pixel-art look with sound effects

Built with Next.js, React, TypeScript and Tailwind CSS. A solver works out the moves and runs in a web worker.

## Run

```
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npm run build
```

Every push to `main` is published to GitHub Pages.
