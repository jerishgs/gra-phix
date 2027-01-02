import type { Globals } from '@/cms/documents';
import InlineScript from './InlineScript';
import Logo from './Logo';

// Runs in the visitor's browser before the first paint, so it is plain JavaScript in one piece.
// The line stands for three real steps: the page has arrived, the typeface, and the picture at
// the top. At the end the line opens into the page. Nothing else is waited for, neither what is
// further down nor the scripts, and after four seconds the page is shown whatever is missing.
function follow(once: boolean) {
  const page = document.documentElement;
  const STEPS = 3;
  const SHORTEST = 600; // ms: anything less would only be a flash
  const LONGEST = 4000;
  try {
    if (once && sessionStorage.getItem('opened')) return;
    sessionStorage.setItem('opened', '1');
  } catch {
    if (once) return;
  }
  const start = performance.now();
  // Only the loading screen gets the value. On the document, every element would inherit it and be
  // calculated anew with every frame.
  const loader = () => document.querySelector<HTMLElement>('.loader');
  const show = (part: number) => loader()?.style.setProperty('--loaded', String(part));
  let done = 0;
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    show(1);
    setTimeout(() => {
      page.dataset.loading = 'done';
      window.dispatchEvent(new Event('opening'));
      setTimeout(() => {
        delete page.dataset.loading;
        loader()?.removeAttribute('style');
      }, 1000);
    }, Math.max(250, SHORTEST - (performance.now() - start)));
  };
  const step = () => {
    done += 1;
    if (done === STEPS) end();
    else if (!over) show(done / STEPS);
  };
  page.dataset.loading = 'on';
  setTimeout(end, LONGEST);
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
      <div aria-hidden className="loader" suppressHydrationWarning>
        <Logo tone="light" image={logo} name="" className="loader-logo" />
        <span className="loader-line"><span className="marker" /></span>
        <p className="loader-text">{text}{percent && <span className="loader-percent" />}</p>
      </div>
    </>
  );
}
