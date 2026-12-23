import { lazy } from 'react';

/**
 * `React.lazy` with a `preload()` that makes the first render synchronous.
 *
 * A plain lazy component always shows its Suspense fallback once, even when its module is already
 * in memory, because a resolved promise still answers a tick later. On a page that arrives as
 * finished HTML that is a flash of the loading screen over the content. After `preload()` this
 * hands React a thenable that answers immediately, so there is no fallback to show.
 */
export function lazyRoute(load) {
  let loaded = null;
  const Route = lazy(() => (loaded ? { then: (resolve) => resolve(loaded) } : load()));
  Route.preload = async () => {
    loaded = await load();
  };
  return Route;
}

export default lazyRoute;
