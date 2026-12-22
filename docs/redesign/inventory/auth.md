# Phase 4 — sign-in pages: inventory, audit, mockup and build

Routes: `/signin`, `/signup` (`pages/AuthPage.jsx`, including its email-code step), `/wizard`
(`pages/Wizard.jsx`), `/2fa` (`pages/TwoFA.jsx`), `/reset-password` (`pages/ResetPasswordPage.jsx`).
`pages/UpdatePasswordPage.jsx` has no route: only `tests/unit/pages/authRedirectOrigin.test.jsx`
imports it. It is left alone.

Captured at 1440 and 390, dark and light, against the local dev server with `/api` and Supabase refused.

## What could not be seen

- **`/2fa`** needs a real Supabase session. Without one it sends you to `/signin`. With the probe
  token it sends you to `/app/dashboard`. Its code was read, not rendered.
- **The email-code step** of sign-in and sign-up needs a password check to pass.
- **Wizard steps 2 to 4** need the API. Step 1 rendered its error state ("Something went wrong")
  because the API was refused.

These stay **unverified** until the seeded non-production account (plan Q1) exists.

## Findings

| # | Where | Finding |
|---|---|---|
| AU-1 | sign in, sign up | axe *color-contrast* (serious) in dark: 8 nodes on sign in, 10 on sign up. All are `text-content-muted` (3.01:1) used as text: the *Required* and *Optional* tags, *OR*, *No account yet?* / *Already registered?*, *Resend code in*, *Checking code…* and the four legal links. The same *Required* tag in `ds/Field` causes the email field's node. |
| AU-2 | sign in, sign up | Primary buttons shout: **SIGN IN →**, **CREATE ACCOUNT & SEND OTP →**, **VERIFY & CONTINUE →**. These are typed capitals, not a CSS transform. The file's own notes leave them for a copy pass. |
| AU-3 | sign in, sign up | The subtitle "Institutional Password + Email OTP Authentication" is jargon. It describes the two steps a person is about to take. |
| AU-4 | sign in, sign up | The *Password*, *Confirm Password* and *Referral code* labels are uppercase, but *Email Address* (`ds/Field`) is not. The labels of one form use two styles. |
| AU-5 | wizard | No `<h1>`. Each step's title is an `<h2>`, and the logo carries the page name. The step labels under the progress dots are monospace prose (62% of the page's text is mono). |
| AU-6 | reset password | The field is the older `Inp`: a monospace uppercase label with a lock icon. The card is a fixed 450px, so at 390 it touches both screen edges. |

## Mockup (approved as shown, 2026-12-22)

| # | Change |
|---|---|
| AU-1 | Those spans and links: `text-content-muted` → `text-content-secondary`. In `ds/Field` this is the *Required* tag only. Icon buttons (show/hide password) keep muted, since it is allowed for non-text elements. |
| AU-2 | **Sign in**, **Create account and send code**, **Verify and continue** (sentence case, no arrow). |
| AU-3 | "Your password, then a one-time code sent to your email" |
| AU-4 | The `uppercase tracking-wide` on those labels goes, so they match *Email Address*. The small *Required*, *Optional* and *OR* tags keep their capitals. |
| AU-5 | Step titles `<h2>` → `<h1>`, one at a time (each step renders one). Step labels lose `font-mono`. The digits in the dots keep it. |
| AU-6 | `ds/Field` (label *New Password*, `autoComplete="new-password"`, required). The card becomes `width: 100%; max-width: 450px` with 16px of page padding. |

Unchanged: every flow, Supabase call, redirect, the OTP gate, the MFA calls, the reset-factor
confirmation dialog, the Google button, and the policy, age and country checks.

### Result of the mockup

16 combos: sign in, sign up, wizard and reset × 1440/390 × dark/light.

- axe serious/critical: before 36 nodes (dark sign in 8+8, sign up 10+10), after **0**.
- Horizontal overflow: 0 before and after.
- The wizard has an `<h1>` on every step.
- Monospace share: wizard 62% → 31% (only the digits are left). Reset page 33% → 0%.

Comparisons: `docs/redesign/phase4/auth/cmp-*.jpg` (before on the left).

### Tests that check the old wording (swaps approved)

`tests/unit/auth_otp.test.jsx`, `authOtpFe04.test.jsx` and `auth_oauth.test.jsx` find the buttons by
their old names. With the mockup, 21 of the 93 tests in the related files fail, all with
"Unable to find … button":

| Assertion today | Proposed replacement |
|---|---|
| `getByRole('button', { name: /SIGN IN →/i })` (11 uses) | `getByRole('button', { name: /^Sign in$/i })` |
| `getByRole('button', { name: /CREATE ACCOUNT & SEND OTP/i })` (4) | `getByRole('button', { name: /Create account and send code/i })` |
| `getByRole('button', { name: /VERIFY & CONTINUE/i })` (5 uses) | `getByRole('button', { name: /Verify and continue/i })` |

`/^Sign in$/` is anchored so that it cannot also match *Continue with Google* or a *Sign in* link.
Each test's behaviour, and what it checks, stays the same.

## Found while building: the reset button did not submit

On `main`, a click on **Update Password** does nothing. `ui/Button` renders `type="button"`
unless told otherwise, so only Enter in the field submitted the form. The button now has
`type="submit"`, and the form has `noValidate` so that an empty submit still shows the page's
own "Password cannot be empty." rather than the browser's popup (this keeps the behaviour
Enter had). New test `tests/unit/pages/resetPasswordSubmit.test.jsx` clicks the button itself.
All three of its tests fail on `main`'s page and pass with the fix. The reset logic
(`updateUser` and its arguments, the redirect) is unchanged.

## Build verification

| Check | Result |
|---|---|
| `npm run prebuild && npm run build` | pass |
| `npm run lint` | 116 warnings, 0 errors (same as `main`) |
| `npx vitest run` (full) | 253 files, 4,913 passed / 14 skipped. Rerun after the review fixes: the 8 related files, 96 tests, pass |
| Playwright `layout` / `a11y` | 34 passed / 20 passed |
| Matrix: sign in, sign up, wizard, reset × 1440/1280/1024/768/430/390/320 × dark/light × reduced motion on/off (112) | axe serious/critical 0, horizontal overflow 0, exactly one `<h1>` on every one |
| Console errors | only the logs of the API and Supabase calls the probe refuses (e.g. `/api/billing/plans` on the wizard). Nothing new |
| Reset page in the browser | a click with an empty field shows the page's own message |

**Unverified:** `/2fa`, the email-code step and wizard steps 2–4 (these need a real session and the
API: plan Q1). No landing LCP/CLS or bundle check, because no landing code changed.

## Reviewer (separate agent)

No high findings.

- **Medium, fixed:** `ds/Field`'s `required` would have let the browser's own popup replace the
  page's empty-password message. Fixed with `noValidate`.
- **Low, fixed:** three comments went stale (AuthPage's uppercase notes, and the wizard logo `alt`
  note, which now says the step `<h1>` names the step, not the product, so `alt="VyomQuant"` stays).
- **Low, noted:** the `ds/Field` *Required* colour change reaches every page that uses `ds/Field`
  (approved; called out in the PR).
- **Low, follow-up:** the unmet password-strength requirement text (`AuthPage.jsx`, `StrengthRequirement`)
  still uses the muted token as text. axe did not scan that state (it needs typing). It is left
  for a later pass rather than widening this PR.

The reviewer said the button "defaults to submit". It does not (`ui/Button` sets
`type="button"`), and the browser check found the bug above.
