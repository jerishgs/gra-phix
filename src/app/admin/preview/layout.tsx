import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import PreviewBridge from '@/components/admin/editor/PreviewBridge';

export const metadata: Metadata = { title: 'Preview' };

// The bridge to the editor is part of the layout, so it stays when a previewed address does not
// exist. That happens for a moment when a new web address is published.
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PreviewBridge />
      {children}
    </>
  );
}
