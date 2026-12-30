# Under the Blossoms

A 3D animated cherry blossom experience built with **Three.js**, **Vite**, and a **liquid glass** UI.

## What's Inside

1. **Full 3D Cherry Blossom Scene**: Procedural sakura trees with layered 5-petal blossom clusters, 600+ tumbling 3D notched petals with pointer-swirl interaction, a twilight-to-sunrise GLSL sky dome with drifting clouds, twinkling stars, glowing moon, and a rippling reflective pond.
2. **Slide-Up Video Reveal**: Clicking **Click here for surprise** slides up a liquid glass cinema frame playing `public/surprise-video.mp4` and transitions smoothly back into the sakura scene when it ends.
3. **Interactive Questions (with Playful 10-Click Escape)**:
   - *"Are you happy with me this year?"*
   - *"Do you really love me?"*
   - Clicking **No** makes the button vanish in a burst of 3D petals and reappear somewhere else on screen. After **10 clicks**, **No** dissolves completely leaving only **Yes**! (Applies to every question.)
4. **Special Love Note Finale**: Blooming golden-rose sky mood, elevated liquid glass love letter with staggered reveal, corner sakura blossoms, and replay controls.
5. **Ambient Wind Chimes**: Optional pentatonic chime toggle (auto-muted while the video plays).

## Customize

Edit [`src/config.js`](./src/config.js) to update the title, questions, tease lines, or final love note. Replace `public/surprise-video.mp4` to change the video.

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output is generated in `dist/` with relative asset paths (`base: './'`) so it can be hosted directly on GitHub Pages, Netlify, or Vercel.
