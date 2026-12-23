# IndexNow

**Status: wired into the frontend deploy, and off until a key exists.** Without the `INDEXNOW_KEY`
secret both deploy steps print the setup instructions and do nothing. Nothing has been submitted to any search engine.

**Canonical host:** `https://www.vyomquant.in`
**Script:** `algo22-terminal/scripts/submit-indexnow.mjs`
**Endpoint:** `https://api.indexnow.org/IndexNow`

---

## 1. What IndexNow is, and what it is not

IndexNow lets a site tell participating engines (Bing, Yandex, Seznam, Naver, and others
that share the pool) that specific URLs have changed, instead of waiting to be recrawled.

**It is a submission protocol, not an indexing guarantee.** A `200` or `202` means the
submission was accepted *for processing*. It is not a statement that anything was crawled,
indexed or ranked. Google does not participate at all.

Submission results and indexing results are therefore tracked separately. Anything written
about IndexNow belongs under "we told them"; anything about indexing needs Search Console or
Bing Webmaster Tools as evidence.

## 2. Turning it on

The key is held as a GitHub Actions secret and the script refuses to invent one — a
fabricated key fails verification at the far end and the submission is discarded, so a
made-up value buys nothing except a log line that looks like success.

1. **Generate a key.** Any 8–128 character string of `[A-Za-z0-9-]`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
   ```

2. **Store it.** GitHub → **Settings → Secrets and variables → Actions → Secrets** →
   *New repository secret*

   | Field | Value |
   | --- | --- |
   | Name | `INDEXNOW_KEY` |
   | Value | the key from step 1 |

3. **Deploy the frontend.** `06-frontend-deploy.yml` does the rest: it writes the ownership file
   into `dist/` before the S3 sync, and submits the changed pages after the CloudFront invalidation.
   The submission step cannot fail a deploy, so read its log the first time.

   IndexNow verifies ownership by fetching `https://www.vyomquant.in/<key>.txt`. The script fetches
   it first and refuses to submit if it is not served.

4. **Optionally register the key in Bing Webmaster Tools.** Not required for a submission to
   be accepted, but it is where the results become visible.

### Why the key file goes to `dist/` and not `public/`

`public/` is committed. A value held in a secret has no business appearing in the working
tree, and committing it would make rotation a code change. `dist/` is what the deploy syncs
to S3, is gitignored, and is rebuilt every time — so the key file exists exactly where it is
served from and nowhere else.

### The key is public, and is still redacted in logs

IndexNow *requires* the key to be readable at a public URL — that is the ownership proof, so
it is not a credential and treating it as one would mean never serving the file the protocol
depends on.

It is still printed as `0123…ef (32 chars)` rather than in full. A full key in CI output
invites someone to paste it into a bug report or a screenshot. It is trivially rotatable, but
only if nobody has to go hunting for where it leaked.

## 3. What gets submitted

The URL list is parsed from **`public/sitemap.xml`**, which `generate-sitemap.mjs` has
already audited: no duplicates, no non-canonical hosts, no private paths, no drafts, and
`/blog` only once an article is published.

Deriving the list from that one audited artifact means this script cannot submit something
the sitemap refuses to advertise. A separate URL list would be a second chance to get that
wrong, and the mistake would be pointing a crawler at an authenticated route.

**It audits the list again anyway**, because the script would otherwise happily POST a
hand-edited sitemap. Verified by mutation — each of these refuses the run:

```
CAUGHT  a private path     → private path: https://www.vyomquant.in/app/dashboard
CAUGHT  an off-host URL    → off-host:     https://vyomquant.in/download
CAUGHT  a duplicate        → duplicate:    https://www.vyomquant.in/download
```

## 4. Not resubmitting unchanged URLs

Repeatedly submitting URLs that have not changed is the main abuse pattern rate limits exist
to punish, so `.indexnow-state.json` records the digest last submitted per URL and only
differences are sent.

| Case | Behaviour |
| --- | --- |
| Nothing changed | **0 URLs sent**, and it says why |
| A URL's `lastmod` moved | that URL only |
| A URL left the sitemap | sent **once**, then dropped from state |
| State file corrupt | treated as "submit everything once" |
| A batch was refused | **state not updated**, so the next run retries |

The digest covers the URL, its `lastmod`, and the visible text of the prerendered page. New words are
a change; a rebuild that only renames assets is not.

### Persisting state in CI

The state file is gitignored, so the workflow keeps it in the Actions cache (`indexnow-state-`). If the
cache is lost, the next deploy resubmits every page once.

## 5. Retries

- **`429` and `5xx` are retried** with exponential backoff, honouring `Retry-After`.
- **`4xx` is not.** A `400` or `403` means the key is wrong or the key file is unreachable,
  and repeating the request cannot fix it — it only adds load to an endpoint that has
  already refused us, which is exactly what rate limits are for.
- A network error is retried up to four attempts total.

## 6. Commands

| Command | Effect |
| --- | --- |
| `node scripts/submit-indexnow.mjs` | Dry run. Prints what would be sent. |
| `… --dry-run` | Same, explicitly. |
| `… --write-key-file` | Writes `dist/<key>.txt`. Needs a build first. |
| `… --submit` | Actually POSTs. |
| `… --require-key` | Exit non-zero if no key is configured. |
| `… --state <path>` | Use a different state file. |

**Submission requires `--submit`.** The default is a dry run, so running the script by
accident cannot send anything.

Without a key the script prints setup instructions and **exits 0**. Exiting non-zero would
make an unconfigured optional integration break a deploy, which is how a team learns to add
`|| true` to the step and stop reading its output. `--require-key` exists for a workflow that
has decided the key must be there.

## 7. Open items

1. **No key has been generated.** Until step 2 above is done, this does nothing.
2. **No submission has ever been made**, so no acceptance has been observed. Nothing in this
   document should be read as evidence that any engine has crawled or indexed anything.
