# Measurement: conversions and page speed

What the public site measures, what it never sends, and the settings only an owner can change.

## 1. Conversion events (GA4)

| Event | Sent when | Parameters |
| --- | --- | --- |
| `sign_up_start` | A valid sign-up form is submitted, or "Continue with Google" is pressed on the sign-up page. Once per method per page load. | `method`: `email`, `google` |
| `sign_up` | The first session of a new account arrives in the browser that started the sign-up, within an hour. | `method` |
| `trial_start` | The server verified the signature on a trial mandate. | `plan`, `billing_interval` |
| `purchase` | The server verified the signature on a payment for a plan or a marketplace strategy. | `product`, `plan`, `billing_interval` |

Code: `src/analytics/funnel.js`. Conditions are those of a page view: analytics consent given, a
Measurement ID configured, and not the desktop app.

**Never sent:** email, user id, order or payment id, amount, currency, strategy name, exchange,
balance, position, referral code. Parameter values come from fixed lists and anything else is dropped.
Page addresses keep campaign parameters only.

**What the numbers leave out**

- Visitors who declined analytics. These are counts of consenting visitors, not of customers.
- Revenue. Without a `transaction_id` GA4 cannot remove duplicates, and the payment provider's id
  identifies a customer's payment. Use the billing records for revenue.
- An account created with Google from the sign-**in** page, a confirmation link opened in another
  browser, and a hosted payment page that returns by redirect.
- Copy-trading profit-share payments, which are fees on an existing customer.

**Owner step.** GA4 → Admin → Events: mark `sign_up`, `trial_start` and `purchase` as key events once
each has appeared. GA4 lists an event only after receiving it.

## 2. Page speed from real visitors (Sentry)

**Why Sentry had no browser data.** The `VITE_SENTRY_DSN` repository secret is empty. Vite inlines it
at build time, so every production build so far has left Sentry out, browser errors included. Sentry's
own library measures LCP, CLS, INP, FCP and TTFB, so the `web-vitals` package is not needed.

**What had to change before the secret could be set.** The old configuration would have started
session replay on 10% of visits, and on every error, without consent. The Privacy Policy describes
Sentry as error diagnostics and promises recording only with consent and never of signed-in pages.
Replay is removed, query strings and fragments are stripped from every report, and the library loads
in its own chunk after first paint.

| Setting | Effect |
| --- | --- |
| Secret `VITE_SENTRY_DSN` | Browser errors are reported. Covered by the current policy. |
| Variable `VITE_SENTRY_TRACES_SAMPLE_RATE` (`0` to `1`, for example `0.2`) | That share of page loads **from visitors who accepted analytics** also report Core Web Vitals. Unset or invalid means none. |

**Owner steps, in this order**

1. Copy the DSN of the browser project from Sentry → Project settings → Client Keys. Add it as the
   Actions secret `VITE_SENTRY_DSN` and deploy the frontend. A DSN is public by design: it ships in
   the page.
2. Before setting the rate, extend the Sentry entry in section 5 of the Privacy Policy, for example:
   "error diagnostics and, with your consent, page-speed measurements". Changing that document is a
   legal decision and raises the policy version.
3. Add the Actions variable `VITE_SENTRY_TRACES_SAMPLE_RATE`, deploy, and read Sentry → Insights →
   Web Vitals. A consenting visitor is measured from the page load after the one where they accept.
