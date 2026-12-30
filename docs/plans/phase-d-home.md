# Phase D: homepage, header, menus and loading screen

Spec: sections 4 to 6, 13, 14, 16 and 18 of the redesign brief, and phase D in `docs/REDESIGN_PLAN.md`.
Exit check: the homepage passes Lighthouse and the responsive matrix.
Status: in progress on the branch `redesign/v2`.

## Art direction

The logo has two marks of its own: the red underscore and the diamond that dots the "i". Everything new is built from them.

- **The underscore opens.** It shows progress (loading, scrolling, the process steps) and it is the line that things open from: the loading screen, the services menu, pictures and headlines.
- **The diamond is the idea.** It marks steps, leads the progress line and is the subject of the About artwork.
- **Artwork.** Eleven 3D renders made only of underscores and diamonds in black, white and the brand red. They are pictures, not WebGL, so nothing heavy runs in the browser. The hero also has a short seamless loop.
- **Motion in three kinds.** One opening sequence on load. One reveal when a section arrives: headline words rise, pictures open. A few scenes tied to the scroll position. Nothing else moves by itself.

The reference site was studied for structure and pacing only. No content, artwork or code was taken from it.

## Design

- **Artwork in the media library.** The files are in `public/art` and listed in `src/cms/artwork.ts`. They appear in the library next to uploads and can be chosen or replaced like any other picture. They cannot be deleted there.
- **Header.** Transparent over the first section, then in the colour of the section below it. The red line under it shows how far the page is scrolled.
- **Services menu.** Opens from the underline on hover, click or keyboard. Shows the services from the dashboard with their descriptions and artwork. Its text and pictures are settings.
- **Phone and tablet menu.** A full-screen `<dialog>`, so focus, Escape and screen readers work as the browser intends.
- **Loading screen.** Shown at the start of a visit until the page, the font and the first picture are ready. The bar is moved by those real steps, not by a timer. It is never shown without JavaScript, and it always ends after a few seconds. A new setting controls when it appears and its text.
- **New section settings.** Hero: shade behind the text and the part of the picture to keep in view. Services: "Stage". Timeline: "Journey". Call to action: a background picture. Entrance animation: "Signature reveal", the new default.
- **Without support or with reduced motion,** every section shows its finished state.

## Tasks

1. Artwork: final renders, the hero loop, the library entries and the starting content.
2. Header, services menu, phone menu.
3. Loading screen.
4. Homepage sections and the motion system.
5. Checks: Lighthouse, 14 screen widths, accessibility, keyboard, reduced motion, no JavaScript, unit and browser tests; update README and the plan.
