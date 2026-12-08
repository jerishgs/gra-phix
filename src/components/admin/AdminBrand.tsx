/* Brand marks for the Payload admin sidebar and login screen. Uses the original logo file. */
import React from 'react'

export function AdminLogo() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: '6px 12px',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo/graphix-logo-wordmark.svg" alt="GRAPHIX_" width={160} height={42} style={{ height: 34, width: 'auto', display: 'block' }} />
    </span>
  )
}

export function AdminIcon() {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/icon.png" alt="GRAPHIX_" width={28} height={28} style={{ width: 28, height: 28 }} />
}
