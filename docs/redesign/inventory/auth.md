# Phase 4 — sign-in pages: inventory, audit and mockup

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

## Mockup (proposed changes, not yet committed)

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

### Tests that check the old wording (need your decision)

`tests/unit/auth_otp.test.jsx`, `authOtpFe04.test.jsx` and `auth_oauth.test.jsx` find the buttons by
their old names. With the mockup, 21 of the 93 tests in the related files fail, all with
"Unable to find … button":

| Assertion today | Proposed replacement |
|---|---|
| `getByRole('button', { name: /SIGN IN →/i })` (17 uses) | `getByRole('button', { name: /^Sign in$/i })` |
| `getByRole('button', { name: /CREATE ACCOUNT & SEND OTP/i })` (4) | `getByRole('button', { name: /Create account and send code/i })` |
| `getByRole('button', { name: /VERIFY & CONTINUE/i })` | `getByRole('button', { name: /Verify and continue/i })` |

`/^Sign in$/` is anchored so that it cannot also match *Continue with Google* or a *Sign in* link.
Each test's behaviour, and what it checks, stays the same.
