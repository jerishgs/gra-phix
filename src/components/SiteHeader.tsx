'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react';
import type { LinkValue } from '@/cms/fields';
import SmartLink from './SmartLink';

export type ServicesMenu = {
  href: string;
  title: string;
  text: string;
  link: LinkValue | null;
  services: { title: string; summary: string; href: string; image: ComponentProps<'img'> | null }[];
};
type Props = { links: LinkValue[]; button?: LinkValue; menu: ServicesMenu | null; logo: ReactNode; phoneLogo: ReactNode; contact: LinkValue[] };

const DARK = ['black', 'charcoal', 'red'];
const MENU_NAME = 'Services menu';
// The browser itself opens and closes the phone menu, so that it works before this script is there.
// Browsers that cannot do so yet are helped by the click handlers.
const PHONE_MENU = 'phone-menu';
const OPENS = { commandfor: PHONE_MENU, command: 'show-modal' };
const CLOSES = { commandfor: PHONE_MENU, command: 'close' };

const usePath = () => usePathname().replace(/^\/admin\/preview/, '') || '/';
const isCurrent = (href: string, path: string) => (href === path ? 'page' : href !== '/' && path.startsWith(`${href}/`) ? true : undefined);

// Menus uncover the next page as they close.
const MenuLink = (props: ComponentProps<typeof SmartLink>) => <SmartLink {...props} transitionTypes={['menu']} />;

// What follows a change of page has to happen together with it, so those are layout effects:
// React holds back ordinary effects until the next page has opened.

// Clear over the first section of a page, then in the colour of the section at its lower edge.
// Never clear over red, or over a picture that can have any colours: the red letter of the logo
// could be lost there.
// Until this has run, the style sheet picks the colour from the page's first section.
function useTone(header: RefObject<HTMLElement | null>) {
  const path = usePathname();
  const [state, setState] = useState<{ dark?: boolean; solid?: boolean }>({});
  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = header.current!.offsetHeight + 1;
      // The last one lies on top: project panels are pinned over each other, inside a section.
      const below = [...document.querySelectorAll<HTMLElement>('.section')].findLast((s) => {
        const { top, bottom } = s.getBoundingClientRect();
        return top <= y && bottom > y;
      });
      const bg = below?.dataset.bg ?? '';
      const next = { dark: DARK.includes(bg), solid: window.scrollY > 8 || bg === 'red' || below?.dataset.header === 'solid' };
      setState((s) => (s.dark === next.dark && s.solid === next.solid ? s : next));
    };
    const later = () => { frame ||= requestAnimationFrame(update); };
    later();
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', later);
      window.removeEventListener('resize', later);
    };
  }, [header, path]);
  return state;
}

export default function SiteHeader({ links, button, menu, logo, phoneLogo, contact }: Props) {
  const path = usePath();
  const header = useRef<HTMLElement>(null);
  const { dark, solid } = useTone(header);
  const [open, setOpen] = useState(false);
  const phoneMenu = useRef<HTMLDialogElement>(null);
  return (
    <>
      <header ref={header} className="site-header" data-tone={open ? 'dark' : dark === undefined ? undefined : dark ? 'dark' : 'light'} data-solid={open || solid}>
        <div className="container-page flex h-(--header-h) items-center justify-between gap-8">
          <SmartLink href="/" className="shrink-0">{logo}</SmartLink>
          <nav aria-label="Main" className="h-full max-lg:hidden">
            <ul className="flex h-full items-center gap-8 xl:gap-10">
              {links.map((l, i) =>
                menu && l.href === menu.href ? (
                  <ServicesItem key={i} link={l} menu={menu} path={path} open={open} setOpen={setOpen} />
                ) : (
                  <li key={i}><SmartLink href={l.href} aria-current={isCurrent(l.href, path)} className="nav-link">{l.label}</SmartLink></li>
                ),
              )}
              {button && <li className="ml-2"><SmartLink href={button.href} className="btn min-h-0 px-6 py-3">{button.label}</SmartLink></li>}
            </ul>
          </nav>
          <button type="button" aria-label="Menu" aria-haspopup="dialog" {...OPENS} onClick={() => phoneMenu.current?.showModal()} className="menu-button lg:hidden"><span /><span /></button>
        </div>
        <span aria-hidden className="read-so-far" />
      </header>
      <PhoneMenu ref={phoneMenu} path={path} {...{ links, button, menu, contact }} logo={phoneLogo} />
    </>
  );
}

/* ---------- services menu on wide screens ---------- */
function ServicesItem({ link, menu, path, open, setOpen }: { link: LinkValue; menu: ServicesMenu; path: string; open: boolean; setOpen: (open: boolean) => void }) {
  const item = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const away = useRef(true);
  const [shown, setShown] = useState(0);

  // The delays keep the menu from opening when the pointer only passes by, and from closing when
  // it takes a short cut to a link.
  const later = useCallback((next: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), delay);
  }, [setOpen]);
  const now = useCallback((next: boolean) => {
    window.clearTimeout(timer.current);
    setOpen(next);
  }, [setOpen]);

  useLayoutEffect(() => now(false), [path, now]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (item.current?.contains(document.activeElement)) button.current?.focus();
      now(false);
    };
    const onPress = (event: PointerEvent) => {
      if (!item.current?.contains(event.target as Node)) now(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open, now]);

  return (
    <li
      ref={item}
      className="flex h-full items-center gap-1"
      // While a page changes, the browser reports a resting pointer as gone and back again. So after
      // a click in here, the menu opens again only for a pointer that really went away.
      onClickCapture={() => { away.current = false; }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && away.current && later(true, 80)}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return;
        const { left, right, top, bottom } = e.currentTarget.getBoundingClientRect();
        if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) away.current = true;
        later(false, 260);
      }}
      onBlur={(e) => { if (e.relatedTarget && !item.current?.contains(e.relatedTarget)) now(false); }}
    >
      <SmartLink href={link.href} aria-current={isCurrent(link.href, path)} className="nav-link">{link.label}</SmartLink>
      <button ref={button} type="button" aria-label={MENU_NAME} aria-expanded={open} aria-controls="services-menu" onClick={() => now(!open)} className="flex size-7 items-center justify-center"><Chevron /></button>
      <div id="services-menu" role="region" aria-label={MENU_NAME} className="services-menu on-dark" data-open={open}>
        <div className="container-page grid grid-cols-12 gap-8 py-14">
          <div className="col-span-3 flex flex-col items-start gap-5 pr-4">
            {menu.title && <p className="t-h3">{menu.title}</p>}
            {menu.text && <p className="text-soft">{menu.text}</p>}
            {menu.link && <MenuLink href={menu.link.href} className="link mt-auto">{menu.link.label}</MenuLink>}
          </div>
          <ul className="-my-4 col-span-9 grid grid-cols-2 content-start gap-x-8 xl:col-span-6">
            {menu.services.map((s, i) => (
              <li key={s.href}>
                <MenuLink href={s.href} aria-current={isCurrent(s.href, path)} onPointerEnter={() => setShown(i)} onFocus={() => setShown(i)} className="services-menu-link">
                  <span className="t-h3">{s.title}</span>
                  <span className="mt-2.5 block text-[0.9375rem] leading-snug text-soft">{s.summary}</span>
                </MenuLink>
              </li>
            ))}
          </ul>
          <div aria-hidden className="relative col-span-3 aspect-square overflow-hidden max-xl:hidden">
            {menu.services.map((s, i) => s.image && <img key={s.href} {...s.image} className="wipe" data-shown={i === shown} />)}
          </div>
        </div>
      </div>
    </li>
  );
}

const Chevron = () => <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-none stroke-current stroke-2 transition-transform duration-300 in-aria-expanded:-scale-y-100"><path d="m1.5 4 4.5 4.5L10.5 4" /></svg>;

/* ---------- full-screen menu on phones and tablets ----------
   A modal <dialog>: the browser keeps the focus inside, hides the page from screen readers and
   closes it with Escape or the back gesture. */
function PhoneMenu({ ref, path, links, button, menu, contact, logo }: Omit<Props, 'phoneLogo'> & { ref: RefObject<HTMLDialogElement | null>; path: string }) {
  const [services, setServices] = useState(false);
  const close = useCallback(() => ref.current?.close(), [ref]);

  // Not when this script starts: the menu may have been opened before.
  const shownOn = useRef(path);
  useLayoutEffect(() => {
    if (shownOn.current !== path) close();
    shownOn.current = path;
  }, [path, close]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 64rem)');
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, [close]);

  // A link to the page that is open already changes nothing, so the menu closes by itself.
  const onClick = (event: MouseEvent) => {
    const href = (event.target as Element).closest('a')?.getAttribute('href');
    if (href && href.split('#')[0] === window.location.pathname) close();
  };

  return (
    <dialog ref={ref} id={PHONE_MENU} aria-label="Menu" onClick={onClick} onClose={() => setServices(false)} className="phone-menu on-dark">
      <div className="container-page flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex h-(--header-h) shrink-0 items-center justify-between bg-surface">
          <MenuLink href="/" className="shrink-0">{logo}</MenuLink>
          <button type="button" aria-label="Close menu" {...CLOSES} onClick={close} className="menu-button" data-open><span /><span /></button>
        </div>
        <nav aria-label="Main" className="my-auto py-6">
          <ul>
            {links.map((l, i) => {
              const list = menu && l.href === menu.href ? menu.services : null;
              return (
                <li key={i} className="phone-menu-item" style={{ '--i': i } as CSSProperties}>
                  <div className="flex items-center justify-between gap-4">
                    <MenuLink href={l.href} aria-current={isCurrent(l.href, path)} className="phone-menu-link">{l.label}</MenuLink>
                    {list && <button type="button" aria-label={MENU_NAME} aria-expanded={services} aria-controls="phone-services" onClick={() => setServices(!services)} className="flex size-12 shrink-0 items-center justify-center"><Chevron /></button>}
                  </div>
                  {list && (
                    <div id="phone-services" className="unfold" data-open={services}>
                      <ul>
                        {list.map((s) => <li key={s.href}><MenuLink href={s.href} aria-current={isCurrent(s.href, path)} className="block py-2.5 text-lg font-semibold text-soft aria-[current]:text-fg">{s.title}</MenuLink></li>)}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="space-y-6 pb-8">
          {button && <MenuLink href={button.href} className="btn w-full sm:w-auto">{button.label}</MenuLink>}
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {contact.map((l, i) => <li key={i}><MenuLink href={l.href} className="inline-block py-1.5 font-semibold text-soft">{l.label}</MenuLink></li>)}
          </ul>
        </div>
      </div>
    </dialog>
  );
}
