import { ViewTransition, type ReactNode } from 'react';

// The next page opens over the one before it, except from a menu: the menu uncovers it already.
// How it looks is at the end of globals.css. Browsers that cannot do this just show the next page.
const change = { menu: 'none', default: 'page' };

export default function PageChange({ children }: { children: ReactNode }) {
  return <ViewTransition enter={change} exit={change} default="none"><div className="page">{children}</div></ViewTransition>;
}
