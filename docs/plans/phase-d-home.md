# Phase D: homepage, header, menus and loading screen

Spec: sections 4 to 6, 13, 14, 16 and 18 of the redesign brief, and phase D in `docs/REDESIGN_PLAN.md`.
Exit check: the homepage passes Lighthouse and the responsive matrix.
Status: done on the branch `redesign/v2`.

## Art direction

The logo has two marks of its own: the red underscore and the diamond that dots the "i". Everything new is built from them.

- **The underscore opens.** It shows progress (loading, scrolling, the process steps) and it is the line that things open from: the loading screen, the services menu, pictures and headlines.
- **The diamond is the idea.** It marks steps, leads the progress line and is the subject of the About artwork.
- **Artwork.** Eleven 3D renders made only of underscores and diamonds in black, white and the brand red. They are pictures, not WebGL, so nothing heavy runs in the browser. The hero also has a short seamless loop.
- **Motion in three kinds.** One opening sequence on load. One reveal when a section arrives: headline words rise, pictures open. A few scenes tied to the scroll position. Nothing else moves by itself.

The reference site was studied for structure and pacing only. No content, artwork or code was taken from it.

## Design

- **Artwork in the media library.** The files are in `public/art` and listed in `src/cms/artwork.ts`. They appear in the library next to uploads and can be chosen or replaced like any other picture. They cannot be changed or deleted there.
- **Header.** Transparent over the first section, then in the colour of the section below it. The red line under it shows how far the page is scrolled.
- **Services menu.** Opens from the underline on hover, click or keyboard. Shows the services from the dashboard with their descriptions and artwork. Its text and pictures are settings.
- **Phone and tablet menu.** A full-screen `<dialog>`, so focus, Escape and screen readers work as the browser intends.
- **Loading screen.** Shown at the start of a visit until the page, the font and the first picture are ready and the page answers to clicks. The bar is moved by those four real steps, not by a timer. It is never shown without JavaScript, and it opens after four seconds even if something is still missing. A new setting controls when it appears and its text.
- **New section settings.** Hero: shade behind the text and the part of the picture to keep in view. Services: "Full-screen pictures beside the list". Process: "Large words on a drawn line". Call to action: a background picture. Entrance animation: "Headlines rise, pictures open", the new default. Projects have an optional preview video.
- **From page to page.** The next page opens over the one before it, from the line under the header, in 450 ms. A menu uncovers the next page as it closes. The browser's Back and Forward buttons change the page at once.
- **Without support or with reduced motion,** every section shows its finished state.

## Decisions made on the way

- **The hero text is vertically centred on wide screens only.** On phones and upright tablets the picture keeps the upper part of the screen and the text stands below it, where it stays readable.
- **Nothing is pinned in the statement and the process.** Pinned scenes hold visitors up on phones.
- **Headlines are split into words only while they move,** so screen readers and search engines get plain headlines.
- **The font is two files:** Latin, and extended Latin for signs such as ₹. Text in other scripts appears in the system font.
- **Pictures are fetched one screen ahead by the script.** Browsers skip pictures that are clipped away, so they opened empty.
- **On phones the WhatsApp button shows only its sign.** With its text it covered the buttons of the hero.
- **Publishing refreshes the pages a second time after five seconds.** A page that was being built during a publish kept its old content for up to an hour.

## Results

Measured on a production build on the development machine, not on Vercel.

| Check | Result |
| --- | --- |
| Lighthouse, homepage, phone | Performance 100, accessibility 100, best practices 100, SEO 100. Largest element after 1.4 s, 80 ms blocked, no layout shift |
| Lighthouse, homepage, desktop | 100 in all four |
| Screen widths | All 14 pages and the not-found page at 14 widths from 320 to 1920 pixels: no sideways scrolling, and no text, picture or button cut off at an edge |
| Accessibility | All pages and both menus on desktop and phone with axe, no findings |
| Tests | 30 unit tests and 68 browser tests |

To be repeated on the real hosting in phase F: the first visit to a page that is not in the cache, and slow phones.
