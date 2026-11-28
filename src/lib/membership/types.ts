// A membership provider answers one question: does this email currently have
// paid access? Circle is the first provider; Stripe or anything else can be
// added later by writing another file like circle.ts.
export type LookupResult = {
  active: boolean;
  // The person's id in the provider, if found.
  externalId?: string;
  // Short human-readable reason, stored for troubleshooting.
  detail: string;
};

export type MembershipProvider = {
  name: string;
  lookup(email: string): Promise<LookupResult>;
};
