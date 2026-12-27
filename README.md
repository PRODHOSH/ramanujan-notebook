<div align="center">

<a href="https://ramanujan-notebook.pages.dev/"><img src="docs/preview.webp" width="100%" alt="The notebook opens on a lamplit desk, the camera moves into a temple street in Kumbakonam, paper slips fly out of a book, and 1,729 cubes rearrange"></a>

# The Notebook Before the World Noticed

The early life and mathematical awakening of Srinivasa Ramanujan,<br>told as a 3D story you scroll through.

[![Live site](https://img.shields.io/badge/Live_site-ramanujan--notebook.pages.dev-a8402b?style=for-the-badge)](https://ramanujan-notebook.pages.dev/)

![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?style=for-the-badge&logo=gsap&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)

</div>

> **Presented at the Mathematics Club's Ramanujan event at VIT Chennai, for Ramanujan Week.**<br>
> Ramanujan was born on 22 December 1887, and India keeps the date as National Mathematics Day.

## Why it exists

The topic I was given was Ramanujan's early life. The usual way to present that is fifteen slides and a lot of bullet points.

But his story already has a perfect object in it: a notebook. He filled his with thousands of results and hardly any proofs, and carried it around Madras looking for someone who could read it. So this presentation *is* a notebook. It sits on a desk under an oil lamp, and you turn its pages by scrolling.

## A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/street.webp" alt="A temple street in Kumbakonam at dusk"><br><b>1889, Kumbakonam.</b> The picture on the page becomes a street you move into.</td>
    <td width="50%"><img src="docs/carr.webp" alt="Thousands of paper slips flying out of an open book"><br><b>1903, the book that started it.</b> 6,165 slips of paper, one for every result in Carr's <i>Synopsis</i>.</td>
  </tr>
  <tr>
    <td><img src="docs/letter.webp" alt="Hardy's photograph and his reply, in the notebook"><br><b>1913, the reply.</b> G. H. Hardy reads the letter from Madras and writes back.</td>
    <td><img src="docs/trinity.webp" alt="Trinity College in the snow"><br><b>1914, Cambridge.</b> War, cold, and an avalanche of ideas.</td>
  </tr>
  <tr>
    <td><img src="docs/taxi.webp" alt="Two cubes built from small wooden blocks on the open notebook"><br><b>1918, taxi number 1729.</b> The same 1,729 cubes make 1³ + 12³, then 9³ + 10³.</td>
    <td><img src="docs/square.webp" alt="A magic square in the notebook, next to birthday fields"><br><b>Your turn.</b> Type your birthday and it becomes a magic square.</td>
  </tr>
</table>

## Try these with an audience

| Stop at | Do this | What they'll see |
| --- | --- | --- |
| **Your turn**, after 1898 | Ask someone for their birthday | A magic square with their date in the top row |
| **1911** | Drag the slider to add more nested roots | The answer creeping towards 3 |
| **1918** | Break up a bigger number | Every way to split it, laid out in beads, until there are far too many |

## Presenting it

| Key | What it does |
| --- | --- |
| `→` `↓` `Space` `Page Down` | Next moment |
| `←` `↑` `Page Up` | Previous moment |
| `Home` / `End` | Jump to the start or end |
| `F` | Full screen |

You can also click any year on the timeline. Sound is off until you turn it on.

**Worried about the Wi-Fi?** On a Mac, build the site once beforehand, then double-click `Start the presentation.command`. It runs without internet.

## On a phone

Phones get their own layout: the scene on top, the words underneath. Swipe to move through it.

<div align="center"><img src="docs/phone.webp" width="620" alt="Three phone screens: the temple street, the magic square and the taxi number cubes"></div>

## What it's made with

| Part | Tool |
| --- | --- |
| 3D scene | Three.js |
| Scroll timeline and text animation | GSAP |
| Smooth scrolling | Lenis |
| Shadows, focus and film look | postprocessing, N8AO |
| Handwritten pages | HTML Canvas |
| Sound | Web Audio API |
| Build and hosting | Vite, Cloudflare Pages |

The site opens with only what the first scene needs. Later pictures load as you get close to them.

## Run it yourself

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```bash
git clone https://github.com/PRODHOSH/ramanujan-notebook.git
cd ramanujan-notebook
npm install
npm run dev
```

Then open [localhost:5187](http://localhost:5187). `npm run build` puts the finished site in `dist`.

<details>
<summary><b>Where to find things in the code</b></summary>

| File | What it holds |
| --- | --- |
| `src/story.js` | The words on screen |
| `src/pages.js` | What is written in the notebook |
| `src/main.js` | Scroll timeline, camera and controls |
| `src/world.js` | Desk, lamp, lighting and loading |
| `src/portal.js` | Moving into the pictures |
| `src/pieces.js` | Paper slips, cubes and beads |
| `public/` | Pictures, photos, textures and 3D models |

</details>

## Sources

- **His life:** [MacTutor, University of St Andrews](https://mathshistory.st-andrews.ac.uk/Biographies/Ramanujan/)
- **Photographs and signature:** Wikimedia Commons, public domain
- **3D models and textures:** [Poly Haven](https://polyhaven.com/), CC0
- **The six scenes you move into:** AI-generated impressions, not historical photographs

---

<div align="center">

Made by [Prodhosh](https://github.com/PRODHOSH) for the Mathematics Club, VIT Chennai

</div>
