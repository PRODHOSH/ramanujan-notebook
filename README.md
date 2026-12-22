# The Notebook Before the World Noticed

A scroll-driven 3D story of Srinivasa Ramanujan, set inside his notebook.

## Present it
- On a Mac, double-click `Start the presentation.command`. It works offline. On a fresh clone, run `npm install` and `npm run build` first, because `dist` is not in the repo.
- Online: Cloudflare Pages, build command `npm run build`, output folder `dist`.
- Opening `dist/index.html` directly will not work; browsers block 3D files that way.

| Key | Does |
| --- | --- |
| → ↓ Space Page Down | next moment (slide clickers work) |
| ← ↑ Page Up | previous moment |
| Home / End | start / end |
| F | full screen |

Two things for the audience: a magic square from any birthday (1900), and breaking numbers apart in beads (1918).

## Change it
`npm install`, then `npm run dev`. Words are in `src/story.js`, page contents in `src/pages.js`, camera and pacing in `src/main.js`.
`npm run build` refreshes `dist`.

## Built with
Three.js, GSAP (ScrollTrigger, SplitText), Lenis, postprocessing, N8AO, Vite.

## Credits
- Photographs of Ramanujan, G. H. Hardy and the Cambridge group, and the signature: Wikimedia Commons, public domain.
- Lamp, pot, watch, wood, leather, slate and lighting: Poly Haven, CC0.
- Six scene pictures: generated with ChatGPT. They are reconstructions, not historical photographs.
- Depth maps: Depth Anything V2 Small.
- Handwriting on the pages is a typeface, not Ramanujan's hand. The signature is his.

## Facts checked against
- MacTutor History of Mathematics, University of St Andrews: https://mathshistory.st-andrews.ac.uk/Biographies/Ramanujan/
- The 6,165 count for Carr's Synopsis: G. H. Hardy, *Ramanujan: Twelve Lectures*
