import Link from 'next/link';
import type { ComponentProps } from 'react';

// Pages on this site use the Next.js router; other websites open in a new tab.
export default function SmartLink({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) {
  if (href.startsWith('/')) return <Link href={href} {...props} />;
  const external = /^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return <a href={href} {...external} {...props} />;
}
