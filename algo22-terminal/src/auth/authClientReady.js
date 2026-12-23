/**
 * Hands the Supabase client to modules that must react to it but must not load it.
 *
 * `apiClient.js` listens for token refreshes. Importing `./supabase.js` to do so put the client
 * in the bundle of every page that reads one public endpoint. `supabase.js` announces itself here
 * when something loads it, so the listener is attached as soon as there is a client and never
 * before one is needed.
 */

let client = null;
const waiting = new Set();

/** Called once, by `supabase.js`. */
export function announceAuthClient(supabase) {
  client = supabase;
  const callbacks = [...waiting];
  waiting.clear();
  callbacks.forEach((callback) => callback(supabase));
}

/** Runs `callback` now if the client is loaded, otherwise when it is. Never loads it. */
export function onAuthClientReady(callback) {
  if (client) callback(client);
  else waiting.add(callback);
}
