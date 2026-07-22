// Wires Clerk as the identity provider for Convex. The issuer domain comes
// from the Clerk dashboard (JWT template named "convex"). Left blank in dev
// until Clerk is configured — Convex simply has no authenticated identities
// then, which is fine because the free flow is anonymous.
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
