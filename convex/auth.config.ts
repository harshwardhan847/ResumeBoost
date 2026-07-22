// Wires Clerk as the identity provider for Convex. The issuer domain comes
// from the Clerk dashboard (JWT template named "convex"). Left blank in dev
// until Clerk is configured — Convex simply has no authenticated identities
// then, which is fine because the free flow is anonymous.
//
// IMPORTANT: `process.env.CLERK_JWT_ISSUER_DOMAIN` is read when this file is
// PUSHED to the deployment, not per-request. Set the var in the Convex
// deployment env (`npx convex env set CLERK_JWT_ISSUER_DOMAIN <domain>`) and
// then re-push (any code change / restart of `convex dev`) — otherwise the
// live provider keeps a stale `domain` and tokens fail with
// "No auth provider found matching the given token".
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
