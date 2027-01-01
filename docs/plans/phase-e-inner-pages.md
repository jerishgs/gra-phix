# Phase E: inner pages

Spec: sections 7 to 13, 15 to 18 of the redesign brief, and phase E in `docs/REDESIGN_PLAN.md`.
Exit check: all routes return 200 with unique metadata.
Status: done on the branch `redesign/v2`. Decisions and results are at the end.

## Direction

The art direction of phase D stays: everything is built from the underscore and the diamond of the logo, and motion comes in three kinds (one opening, one reveal per section, a few scenes tied to scrolling or to the visitor's hand).

- **Every page opens with its own picture.** Eleven new renders of the same family. The page takes the colour of its picture: black, red or light grey. A service opens with the wide version of the picture that stands for it everywhere else.
- **One memorable part per page.** Everything around it stays quiet.
- **An illustration explains, it does not claim.** Nothing in a scene looks like a result, a client or a figure. Sample values are labelled.

| Page | Opening picture | Memorable part |
| --- | --- | --- |
| About | Gates of diamonds, light at the end | "Design. Create. Grow.": three pictures, the one pointed at opens |
| Services | Stairs of bars, the diamond on top | Six full-width scenes in turn, then the chain of connected capabilities |
| Graphic Design | Shapes on red | Six designed pieces in a gallery that moves sideways with the page |
| Social Media Management | Field of diamonds | A phone whose feed runs with the page, between two walls of posts |
| PPC Advertising | Rings on light grey | A budget that the visitor moves with a slider, labelled as an example |
| Branding | Block and diamond on red | An identity board that takes the colour the visitor chooses |
| SEO | Stack of bars | A result that climbs with every capability read |
| Website Development | Layers of a page on light grey | This website in a browser window and on a phone |
| Portfolio | An exhibition of prints | A grid of unequal tiles that rearranges itself when filtered |
| Insights | A magazine, fanned out | The newest article as a cover story |
| Contact | One glowing line | A form in which every field is an underscore |

## Sections

New section types, each with its own fields in the dashboard: Expanding pictures, Connected points, Sideways gallery, Social media feed, Campaign example, Brand identity board, Search illustration, Website on screens. The list for adding a section is grouped, because it grows from 17 to 25.

Changes to existing ones:

- **Hero, call to action:** the text and the shade follow the chosen background, so a light picture gets black text. New focus "Right third". A service page shows where one is (Services / Branding).
- **Image and text** without an image: large headline over the full width, the text in two columns below it.
- **Key points:** two new layouts, "Large sentences" and "Stepped rows". Rows without text stand beside the headline.
- **Services:** "Picture wall", and "Alternating panels" now fill the screen, each on its own colour.
- **Timeline** side by side: the line is drawn while scrolling.
- **Statistics:** the figures count up once.
- **Projects** with filters: unequal tiles, animated filtering.
- **Articles** with filters: a cover story and a composed grid that also works with one, two or three articles.
- **Contact:** large fields on the dark ground of the hero.
- **Long text:** a list of contents beside the text, for the legal pages.

Fixed pages:

- **Project:** full-screen hero with the main picture, facts, large overview, chapters with headings that stay in view, gallery of unequal pictures, outcome, related projects.
- **Article:** light, for reading. Title, summary, author and date, main picture, text with a list of contents and share links beside it, related articles.

New words the visitor sees (contents, share, copy link, link copied) are in Site settings, Small labels.

## Rules for the texts

- Texts from the brief and from the current website stay as they are.
- New texts (benefits, questions and answers, the scenes) say what the discipline does and how the agency already describes its work. No figures, no promises, no prices, no client names.
- Privacy Policy and Terms and Conditions stay unpublished until their texts are supplied.

## Tasks

Each task ends with its own tests passing. Tests are written first and must have failed.

1. **Pictures.** Eleven wide renders, six designed pieces, posts for the feed, screens of this website. Listed in `src/cms/artwork.ts`. Check: `artwork.test.ts`.
2. **Openings.** Light and red covers, "Right third", breadcrumbs, new focus setting. Check: every inner page has a picture that is fetched first and loads; breadcrumbs lead back; contrast.
3. **About.** Large story, sentences, rows, expanding pictures, picture wall, counting figures, drawn process line. Check: pointing opens a picture and hides no text; the final figure is exactly what was entered.
4. **Services.** Panels, chain, stepped rows. Check: every service has number, title, description, picture, capabilities and link.
5. **Service pages.** Six scenes, introductions, benefits, questions. Check: each scene by keyboard and pointer, the label on sample data, no scene without its text.
6. **Portfolio and projects.** Tiles, animated filter, project page. Check: filter by keyboard, addresses, page without optional fields.
7. **Insights and articles.** Cover story, grid, contents, share links. Check: contents lead to headings, share addresses, copy.
8. **Contact, legal pages.** Form, details, contents for long texts. Check: an enquiry is recorded, errors are announced.
9. **Dashboard.** Grouped list of sections, previews of all new sections. Check: every type can be added, filled in and published.
10. **Verify.** Unit and browser tests on a clean database, axe, 14 widths, Lighthouse, development mode, build without database settings, review of the whole difference. README and plan updated.

## Review focus

Classes of input the examples do not show: one item or the maximum number of items in every new section, very long titles, missing pictures and texts, no projects or articles, a filter that leaves one tile, no hover, no pointer, no scroll-driven animations, reduced motion, right after a change of page, and the dashboard preview.

## Decisions made on the way

- **The eight scenes are ordinary section types.** They can be used on any page, and every word and picture in them is a field. Graphic Design and SEO show their capabilities inside the scene, not again as a list.
- **Mock-ups show the agency's own brand and say so.** Real work replaces them as soon as there is some. Two pictures in the browser and phone illustration show the Services page of this website and have to be taken again when that page changes.
- **Scenes stay put only where they fit.** The moving gallery is a vertical list on phones and upright tablets, and the service screens rest on the screen only while nothing of them is cut off.
- **The header is solid over red openings and project covers,** where the logo and the menu could not be read otherwise.
- **The newest article is the cover story,** and the filters list only categories that have entries.
- **A project ends like the Portfolio page, an article like the Insights page.** Related projects are filled up with other categories when there are fewer than two of the same.
- **Service and budget are visible choices** instead of lists that have to be opened. No budget is chosen in advance.
- **Any content fits.** Headlines get smaller until their widest word fits, other long words break, and the shade on a picture reaches as far as the text on it. Limits in the fields keep the rest in shape.
- **A page is shared with its first picture** unless another one is chosen, always as a small JPG or PNG, because messengers skip large files.
- **The enquiry form needs the script,** as before. Without it the browser does not put the answers into the address.

## Results

Measured on a production build on the development machine, not on Vercel.

| Check | Result |
| --- | --- |
| Routes | All 14 answer with 200, each with its own title, description, address, sharing picture and one main heading |
| Lighthouse, inner pages, phone | Accessibility, best practices and SEO 100 on all 13. Performance 98 to 100 on Services, About and Social Media Management |
| Lighthouse, homepage | Phone: performance 96 to 100 in 11 runs, depending on how fast the machine was at the time; largest element after 1.4 s (2.0 s on the very first load), 90 to 190 ms blocked. Desktop: 100 in all four |
| Screen widths | 25 pages at 14 widths from 320 to 1920 pixels: nothing cut off at an edge |
| Accessibility | All pages and both menus on desktop and phone with axe, no findings |
| Content | Every section with its shortest and its longest content at six widths; every text on a picture measured against its background |
| Dashboard | Every page, every opened section and every dialog at seven widths: nothing wider than its frame. The same with the longest content of every section |
| Tests | 33 unit tests and 110 browser tests |

To be repeated on the real hosting in phase F: the first visit to a page that is not in the cache, and slow phones.
