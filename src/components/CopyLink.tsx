'use client';

import { useState } from 'react';

export default function CopyLink({ url, label, done }: { url: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      window.prompt(label, url); // not allowed here: the address is shown, ready to be copied by hand
    }
  };
  return (
    <>
      <button type="button" className="link" onClick={copy}>{copied && done ? done : label}</button>
      <span role="status" className="sr-only">{copied && done}</span>
    </>
  );
}
