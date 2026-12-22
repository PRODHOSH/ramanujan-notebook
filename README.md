# The Notebook Before the World Noticed

**Live site: [ramanujan-notebook.pages.dev](https://ramanujan-notebook.pages.dev/)**

[![A leather notebook on a lamplit desk, with an oil lamp, an inkwell and a writing slate](public/og.jpg)](https://ramanujan-notebook.pages.dev/)

An interactive 3D website about the early life and mathematical awakening of Srinivasa Ramanujan, made for a Ramanujan week mathematics event.

It takes the place of a slide deck. You start at a desk with a closed notebook. As you scroll, the pages turn and the story moves from a temple street in Kumbakonam to Cambridge, and on to the lost notebook.

## What's inside

- **His life in order**, from 1887 to 1920, with a timeline you can click to jump around.
- **Six scenes you move into**, including the temple street, the Madras port office and Trinity College.
- **Carr's *Synopsis***, shown as 6,165 slips of paper, one for each result in the book.
- **The taxi number**, built from 1,729 cubes that rearrange from 1³ + 12³ into 9³ + 10³.

Three things to try with an audience:

| Try this | Where | What happens |
| --- | --- | --- |
| Enter a birthday | 1900 | It becomes a magic square |
| Add more nested roots | 1911 | The answer closes in on 3 |
| Break up a number | 1918 | See how many ways it can be done |

## Presenting

A laptop is best for presenting. On phones, the site switches to its own upright layout: swipe to move through it.

| Key | Action |
| --- | --- |
| `→` `↓` `Space` `Page Down` | Next moment |
| `←` `↑` `Page Up` | Previous moment |
| `Home` / `End` | Start / end |
| `F` | Full screen |

**No internet at the venue?** On a Mac, build the site once (see below), then double-click `Start the presentation.command`.

## Tech stack

| Part | Tool |
| --- | --- |
| 3D scene | Three.js |
| Animation and scroll timeline | GSAP (ScrollTrigger, SplitText) |
| Smooth scrolling | Lenis |
| Lighting and camera effects | postprocessing, N8AO |
| Notebook pages | HTML Canvas |
| Sound | Web Audio API |
| Build tool | Vite |
| Hosting | Cloudflare Pages |

## Run it locally

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open [localhost:5187](http://localhost:5187). To make the final version, run `npm run build`. It goes into `dist`.

## Where things are

| File | What it holds |
| --- | --- |
| `index.html` | Opening title and link preview |
| `src/story.js` | The words on screen |
| `src/pages.js` | What is written in the notebook |
| `src/main.js` | Scroll timeline, camera and controls |
| `src/world.js` | Desk, lamp, lighting and loading |
| `public/` | Pictures, photos, textures and 3D models |

Every push to `main` updates the live site.

## Sources

- **Biography:** [MacTutor, University of St Andrews](https://mathshistory.st-andrews.ac.uk/Biographies/Ramanujan/)
- **Photographs and signature:** Wikimedia Commons, public domain
- **3D models and textures:** Poly Haven, CC0
- **Scene pictures:** AI-generated impressions, not historical photographs
