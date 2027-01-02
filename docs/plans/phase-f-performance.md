# Phase F: performance

Spec: section 16 of the redesign brief (code quality and performance), sections 13 and 14 for movement and the loading screen, and phase F in `docs/REDESIGN_PLAN.md`.
Exit check: strong Core Web Vitals on the homepage and the Services page, and no regressions.
Status: done on the branch `redesign/v2`. Decisions and results are at the end.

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
7. **A smaller homepage video for phones,** with the part they show. Check: each screen loads only its own; it lies exactly over the picture; the picture stays the largest element.
8. **Caching.** Own files a week, optimised pictures a month. A changed file gets a new name.
9. **Unused exports** are removed.
10. **Verify.** Unit and browser tests on a clean database, routes, accessibility, screen widths, without script, Lighthouse and the slow line before and after. Plan and README updated.

## Left as it is

- **Styles inside the page instead of in a file** (an experimental setting of Next.js). Tried: the first painting came 0.13 s sooner, the page did not open any sooner, and every page became 25 KB heavier.
- **The "28 KB of unused script" and "14 KB for older browsers"** that Lighthouse reports. The first is inside React itself. The second is an estimate; the real part is 0.6 KB, and some browsers still need it.

## Review focus

Classes of input the examples do not show: scripts that arrive late or never, a page opened from the browser's cache, a picture or video replaced in the dashboard, a service without a page of its own, links to unpublished entries, the same page on a very sharp, a very wide and an upright screen, a screen that is turned, and the dashboard preview.

## Decisions made on the way

- **The page no longer waits for the scripts.** On a slow line they arrive about 0.6 s after it has opened. Until then the headline stands still instead of rising, and the header does not follow the colour below it yet. The phone menu works from the start, because the browser opens it by itself.
- **The phone video is chosen by the shape of its own box,** not by the screen. The dashboard also allows lower sections, which show more of the sides; there, on tablets, and with any other video or focus, the wide file plays as before.
- **A picture keeps the same size in different places** where the sizes are close, so that it comes from the browser's cache the second time. The walls and the phone of the social media illustration therefore share their files, although the walls could do with smaller ones.
- **Services and projects are found through their lists,** which every page reads anyway. Articles are still read one by one, because the lists do not carry their text.
- **Nothing is built or warmed up in advance.** The first visitor after a publication waits for the database once, which now takes a fraction of a second. At the release every page is opened once.
- **The region is set in a file** (`vercel.json`), so that it is versioned and visible.
- **Automatic picture sizes were tried and dropped.** They measure the box, not the cropped picture in it, so covers became blurred, and more was loaded in total.

## Results

Measured on a production build on the development machine, not on Vercel. "Before" is the end of phase E with the same content. Times are the middle of three to five visits.

| What | Before | After |
| --- | --- | --- |
| Homepage opens, slow phone line | 2.3 s | 1.35 s |
| Services opens, slow phone line | 2.2 s | 1.35 s |
| Homepage opens, phone on a fast line | 1.3 s | 0.8 s |
| Homepage and Services open, very slow phone (processor slowed down six times) on a good line | 1.9 and 1.8 s | 1.2 and 1.1 s |
| The next page after a tap, slow to fast line | 0.25 to 0.5 s | the same |
| Work on styles while the homepage loads | 619 ms | 135 ms |
| Scripts of a page | 152 KB | 146 KB |
| Styles of a page | 23 KB | 20 KB |
| Homepage video on a phone | 567 KB | 239 KB |
| Pictures of 13 pages together: phone, tablet, laptop, large screen | 1,120, 1,246, 831, 1,017 KB | 805, 995, 663, 797 KB |
| Database requests for a page that is not in the cache | 5 to 7, Services 11 | 4 to 6, Services 5 |
| First answer for such a page, with the delay between the US and Mumbai | 0.7 to 0.8 s | 0.25 to 0.7 s |

| Check | Result |
| --- | --- |
| Lighthouse, homepage and Services | 100 in performance, accessibility, best practices and SEO, on phone and desktop. Largest element on a phone after 1.5 and 1.1 s, 60 to 70 ms blocked, layout shift 0.001 |
| Addresses | All 14 answer with 200, each with its own title, description, address, sharing picture and one main heading |
| Screen widths | 25 pages at 14 widths from 320 to 1920 pixels: nothing cut off at an edge |
| Accessibility | All pages and both menus on desktop and phone with axe, no findings |
| Without JavaScript | Every text, picture and control comes into view |
| Messages, memory | No message in the console on any page, also none about hydration in development mode. Memory the same as before after 80 page changes |
| Looks | 28 views of the website and 34 of the dashboard compared with phase E, pixel by pixel: no difference after the styles were split. The new picture sizes change single pixels, nothing that can be seen |
| Dashboard | Every page, every opened section and every dialog at seven widths: nothing wider than its frame |
| Tests | 35 unit tests and 115 browser tests |

During a page change React now waits for the picture at the top of the next page, for 0.8 s at most, because pictures no longer bring a script of their own. Measured on three lines, also with a tap right after the page had loaded: no delay. Until a minute after the change it also keeps the page that was left in memory, which is not a leak.

Only the real hosting can show how long the first visit to a page outside the cache takes there, and what Vercel tells browsers about resized pictures. Both are on the release list in `docs/REDESIGN_PLAN.md`.
