import { SITE } from "@/data/site";

/** @deprecated Prefer SITE from @/data/site — kept for EXTEND compatibility */
export const BUSINESS = {
  name: SITE.name,
  tagline: SITE.tagline,
  instagramBio: SITE.instagramBio,
  owner: SITE.owner,
  whatsappE164: SITE.whatsappE164,
  whatsappDisplay: SITE.whatsappDisplay,
  email: SITE.email,
  instagramHandle: SITE.instagramHandle,
  instagramUrl: SITE.instagramUrl,
  instagramDm: SITE.instagramDm,
  currency: SITE.currency,
  siteUrl: SITE.siteUrl,
  features: SITE.features,
} as const;
