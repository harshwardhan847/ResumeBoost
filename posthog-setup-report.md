# PostHog setup report

PostHog browser analytics, authenticated user attribution, exception tracking, eleven product events, and a starter dashboard were added to the Next.js App Router application.

## Installed and initialized

- Added `posthog-js` `^1.300.0` to `package.json`; npm installation completed and updated `package-lock.json`.
- Browser PostHog initialization is in `instrumentation-client.ts`, using `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` from the environment. Initialization is guarded: production remains a no-op when configuration is absent, while development reports the required configuration error. Defaults, exception capture, and development debug logging remain enabled.
- The real public configuration values were stored in `.env.local`; the variable names and placeholders are documented in `.env.example`.
- No server-side/Convex PostHog capture was added. The earlier plan considered `posthog-node`, but review removed it because no server integration calls it.
- No CSP changes were needed because the review found no CSP configuration.

## Events instrumented

These are instrumented call sites, not confirmed deliveries. The run did not observe events arriving in PostHog.

| Event | What it measures | File |
|---|---|---|
| `resume_upload_analysis_started` | A user submits an uploaded PDF or DOCX for resume analysis. | `src/components/analyze/upload-flow.tsx` |
| `extra_analysis_checkout_started` | A signed-in user opens checkout to purchase an additional analysis credit. | `src/components/analyze/buy-analysis-button.tsx` |
| `optimization_checkout_started` | A signed-in user opens checkout for a selected optimization tier. | `src/components/checkout/checkout-authed.tsx` |
| `optimization_checkout_completed` | The payment provider reports a completed optimization checkout in the browser. | `src/components/checkout/checkout-authed.tsx` |
| `resume_generation_started` | A paid user submits optional follow-up answers and starts optimized resume generation. | `src/components/checkout/generate-step.tsx` |
| `manual_resume_analysis_started` | A user submits a completed manual resume draft for analysis. | `src/components/builder/steps/review-step.tsx` |
| `resume_builder_started` | A user starts the guided resume builder with a selected document mode. | `src/app/dashboard/build/page.tsx` |
| `resume_builder_reset` | A user discards an in-progress guided resume draft and starts over. | `src/app/dashboard/build/page.tsx` |
| `resume_downloaded` | A user downloads a generated resume or cover-letter asset. | `src/components/dashboard/order-deliverables.tsx` |
| `cover_letter_viewed` | A user opens generated cover-letter text in their deliverables. | `src/components/dashboard/order-deliverables.tsx` |
| `linkedin_content_viewed` | A user opens generated LinkedIn content in their deliverables. | `src/components/dashboard/order-deliverables.tsx` |

The event plan records contextual and aggregate properties only. Resume contents, job-description text, contact details, names, and emails were not added to event properties.

## Identification

Identification was wired, not skipped. `src/components/providers/anon-merge-on-sign-in.tsx` uses Clerk's stable `user.id` as the PostHog distinct ID, sends email and name as person properties, identifies once after Clerk resolves, resets on logout, and resets before direct account switching. `src/components/providers/app-providers.tsx` mounts this boundary inside the Clerk and Convex providers. Browser capture sites therefore rely on the shared identity and do not pass duplicate IDs.

Server-side/Convex events remain unresolved: client identity does not cross that boundary, and no server runtime PostHog configuration was established. If authoritative payment or webhook events are added later, they need per-request identity using the authenticated Clerk subject and real deployment environment configuration.

## Error tracking

`src/app/global-error.tsx` reports uncaught App Router boundary errors with `posthog.captureException(error)` from an effect and renders a recovery action. Client initialization also enables exception capture. The run verified the integration code and build, but did not trigger an error and therefore did not confirm an exception event arrived in PostHog.

## Dashboard

[Analytics basics (wizard)](https://us.posthog.com/project/524840/dashboard/1892861)

The dashboard contains five tagged insights: resume analysis starts, optimization checkout conversion, resume builder activation, resume generation/download comparison, and deliverable engagement. They are configured against the instrumented event names and may be empty until users generate data. The run verified successful dashboard and insight creation, not event delivery or populated results.

## Verification and conflicts

- `npm install` completed, adding the SDK dependency and updating the lockfile.
- `npm run build` completed successfully: compilation, TypeScript checking, and generation of all 33 static pages passed.
- `npm run lint` did not pass project-wide. It reported two pre-existing `react-hooks/set-state-in-effect` errors in `dashboard-mobile-nav.tsx` and `site-mobile-nav.tsx`, plus nine warnings. No PostHog-touched file produced a lint finding. This is the full known build-quality conflict; it was not introduced by this integration.
- The run did not run the test suite, start the app, exercise the instrumented flows, or observe events arriving in PostHog.
- npm reported seven dependency audit findings; no remediation was attempted because it was outside the integration scope.

## Unresolved follow-ups

1. **Server attribution is unresolved.** Convex/server-side actions and the payment webhook were not instrumented, so authoritative server outcomes are absent and browser checkout completion should not be treated as settlement truth. Leaving this unresolved limits reliable payment and backend conversion analysis. Relevant future call sites are the existing server/Convex handlers; no PostHog server file was created in this run.
2. **Event delivery is unconfirmed.** The build proves code compiles, not that captures reach PostHog. Without exercising flows in a real browser, dashboard trends remain unvalidated.

## Before you merge

- [ ] Run a production build from the final checkout and resolve any integration-caused type or build errors; the integration build was already verified in `package.json` scripts (`build`) but deployment settings remain user-owned.
- [ ] Run the test suite and update mocks or fixtures for the capture calls in `src/components/analyze/upload-flow.tsx`, `src/components/analyze/buy-analysis-button.tsx`, `src/components/checkout/checkout-authed.tsx`, `src/components/checkout/generate-step.tsx`, `src/components/builder/steps/review-step.tsx`, `src/app/dashboard/build/page.tsx`, and `src/components/dashboard/order-deliverables.tsx`.
- [ ] Set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` from `.env.example` in every deployment environment, not only `.env.local`; inspect `instrumentation-client.ts` for the runtime reads.
- [ ] Fix or explicitly accept the unrelated lint errors in `dashboard-mobile-nav.tsx` and `site-mobile-nav.tsx` before merging if CI requires a clean project-wide lint.
- [ ] Exercise authenticated and returning-user flows and confirm `identify` behavior in `src/components/providers/anon-merge-on-sign-in.tsx`, including logout and account switching.
- [ ] Trigger each instrumented action and verify the eleven event names in PostHog; inspect the capture sites listed above because this run did not observe delivery.
- [ ] Decide whether to add server-side/Convex and webhook instrumentation with real deployment configuration and stable Clerk IDs before relying on backend or payment attribution.
