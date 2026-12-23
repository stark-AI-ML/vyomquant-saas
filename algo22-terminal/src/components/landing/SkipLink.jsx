/**
 * The first stop for a keyboard: past the navigation, to the page. Hidden until it has focus.
 * The target needs `id="main-content"` and `tabIndex={-1}`, or only the scroll position moves.
 */

import React from 'react'

export default function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:border-line-default focus:bg-surface-panel focus:px-4 focus:py-2 focus:text-small focus:font-medium focus:text-content-primary focus:outline-none focus:ring-2 focus:ring-brand"
    >
      Skip to main content
    </a>
  )
}
