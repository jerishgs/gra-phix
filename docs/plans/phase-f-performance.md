# Phase F: performance

Spec: section 16 of the redesign brief (code quality and performance), sections 13 and 14 for movement and the loading screen, and phase F in `docs/REDESIGN_PLAN.md`.
Exit check: strong Core Web Vitals on the homepage and the Services page, and no regressions.
Status: in progress on the branch `redesign/v2`.

## Findings

Measured on a production build on the development machine. "Slow line" is a stand-in for the real hosting (HTTP/2, brotli, important files first) at the end of a line with 1.6 Mbit/s and 150 ms, on a processor slowed down four times.

| Question from the brief | Finding |
| --- | --- |
| Unused components, duplicates, dead code | No unused file or component. Nine functions and types are marked for use elsewhere but used only in their own file |
| Unused CSS | No unused class, variable or animation. But visitors also load the styles of the dashboard: 12% of the file |
| Unused assets | None. Every picture is in the library |
| Duplicate dependencies | None |
| Unnecessary JavaScript | 157 KB, of which 138 KB are React and Next.js. 6 KB and some start-up time go into pictures, which need no script |
| Animations | Scrolling costs 1 to 4 ms per frame on a slowed-down phone, which is fine. The loading screen recalculates the whole page on every frame |
| Loading screen | On a slow line the text and the picture are there after 1.1 s, but it opens after 2.4 s, because it waits for the scripts |
| Requests | Loading ahead costs 1 KB per link, and the next page is there 0.4 s after a tap on a slow line. Nothing to change |
| Database | A page needs 5 to 7 requests in three steps. Services needs 11, because it asks for its six pages one by one. An unknown address asks twice for the same thing |
| Distance to the database | The code runs in the US, the database is in Mumbai. A page that is not in the cache takes 0.7 s instead of 0.05 s because of this alone |
| Oversized pictures | The gallery, the feed, the expanding pictures and the phone illustration load pictures two to three times as wide as needed. One cover picture is too small |
| Video | The homepage video is two thirds of what a phone downloads (568 KB), and an upright screen shows only its middle third |
| Caching | Pictures, videos and logos are checked with the server on every visit. Optimised pictures are made again every four hours |
| Console errors, memory leaks | None. 80 page changes in a row leave nothing behind |

## Tasks

Each task ends with its own tests passing. Tests are written first and must have failed.

1. **Loading screen.** It opens as soon as the text, the typeface and the picture at the top are there, without waiting for the scripts. The growing line no longer touches the rest of the page. Check: it opens while the scripts are still missing; nothing is left behind.
2. **Pictures without script.** They are prepared on the server with the same addresses and sizes as before. Check: the pages look the same pixel for pixel, the first picture is still fetched first, and the scripts get smaller.
3. **Styles of the dashboard in a file of their own.** Check: website, preview and dashboard look the same pixel for pixel.
4. **Database.** One request for all service pages and for all linked entries, none twice. Check: count them on first visits.
5. **Server next to the database:** `vercel.json` with the region Mumbai. Every Vercel plan allows one region.
6. **Right sizes for pictures.** Check: no picture much larger than it is shown, none smaller, on four screens.
7. **An upright homepage video for upright screens.** Check: each screen loads only its own; the picture stays the largest element.
8. **Caching.** Own files a week, optimised pictures a month. A changed file gets a new name.
9. **Unused exports** are removed.
10. **Verify.** Unit and browser tests on a clean database, routes, accessibility, screen widths, without script, Lighthouse and the slow line before and after. Plan and README updated.

## Left as it is

- **Styles inside the page instead of in a file** (an experimental setting of Next.js). Tried: the first painting came 0.13 s sooner, the page did not open any sooner, and every page became 25 KB heavier.
- **The "28 KB of unused script" and "14 KB for older browsers"** that Lighthouse reports. The first is inside React itself. The second is an estimate; the real part is 0.6 KB, and some browsers still need it.

## Review focus

Classes of input the examples do not show: scripts that arrive late or never, a page opened from the browser's cache, a picture or video replaced in the dashboard, a service without a page of its own, links to unpublished entries, the same page on a very sharp, a very wide and an upright screen, a screen that is turned, and the dashboard preview.
