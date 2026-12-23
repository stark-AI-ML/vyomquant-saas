/** The creator section's call to action, for a visitor who may or may not be able to publish yet. */

import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CreatorLink({ canPublish = false }) {
  return (
    <Link
      to={canPublish ? '/app/marketplace' : '/signup'}
      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-content-inverse transition-colors duration-150 hover:bg-brand-hover"
    >
      {canPublish ? 'Publish a strategy' : 'Become a Strategy Creator'}
      <ArrowRight className="h-4 w-4" />
    </Link>
  )
}
