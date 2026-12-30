import type { Globals } from '@/cms/documents';
import InlineScript from './InlineScript';
import Logo from './Logo';

// Runs in the visitor's browser before the first paint, so it is plain JavaScript in one piece.
// The line stands for four real steps: the page has arrived, the typeface, the picture at the
// top, and the page answers to clicks (the "ready" event comes from Motion.tsx). At the end the
// line opens into the page. Nothing below the first section is waited for, and after four
// seconds the page is shown whatever is still missing.
function follow(once: boolean) {
  const page = document.documentElement;
  const STEPS = 4;
  const SHORTEST = 600; // ms: anything less would only be a flash
  const LONGEST = 4000;
  try {
    if (once && sessionStorage.getItem('opened')) return;
    sessionStorage.setItem('opened', '1');
  } catch {
    if (once) return;
  }
  const start = performance.now();
  let done = 0;
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    page.style.setProperty('--loaded', '1');
    setTimeout(() => {
      page.dataset.loading = 'done';
      window.dispatchEvent(new Event('opening'));
      setTimeout(() => {
        delete page.dataset.loading;
        page.removeAttribute('style');
      }, 1200);
    }, Math.max(300, SHORTEST - (performance.now() - start)));
  };
  const step = () => {
    done += 1;
    if (!over) page.style.setProperty('--loaded', String(done / STEPS));
    if (done === STEPS) end();
  };
  page.dataset.loading = 'on';
  setTimeout(end, LONGEST);
  window.addEventListener('ready', step, { once: true });
  document.addEventListener('DOMContentLoaded', () => {
    step();
    const family = getComputedStyle(document.body).fontFamily;
    document.fonts.load(`800 1em ${family}`).then(step, step);
    const picture = document.querySelector('main .section')?.querySelector<HTMLImageElement>(':scope > .backdrop > img');
    if (picture) picture.decode().then(step, step);
    else step();
  });
}

export default function Loader({ settings: { show, text, percent }, logo }: { settings: Globals['loader']; logo: Globals['header']['logoLight'] }) {
  if (show === 'off') return null;
  return (
    <>
      <InlineScript code={`(${follow})(${show === 'first'})`} />
      <div aria-hidden className="loader">
        <Logo tone="light" image={logo} name="" className="loader-logo" />
        <span className="loader-line"><span className="marker" /></span>
        <p className="loader-text">{text}{percent && <span className="loader-percent" />}</p>
      </div>
    </>
  );
}
