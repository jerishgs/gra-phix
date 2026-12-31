import Link from 'next/link';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'a'>, 'href'> & { href: string; transitionTypes?: string[] };

// Pages on this site use the Next.js router; other websites open in a new tab.
export default function SmartLink({ href, transitionTypes, ...props }: Props) {
  if (href.startsWith('/')) return <Link href={href} transitionTypes={transitionTypes} {...props} />;
  const external = /^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return <a href={href} {...external} {...props} />;
}
