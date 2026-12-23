/** {@link CreatorLink} for someone with a session: the server's entitlement answer picks the target. */

import React from 'react'

import { FEATURES } from '../../design/entitlements'
import { useFeature } from '../gates'
import CreatorLink from './CreatorLink'

export default function EntitledCreatorLink() {
  const { permitted, isReady } = useFeature(FEATURES.MARKETPLACE_PUBLISH)
  return <CreatorLink canPublish={isReady && permitted} />
}
