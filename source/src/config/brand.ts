// Brand + business configuration. Edit here, not in components.

export const BRAND = {
  name: "BUK",
  sub: "Bridal Co.",
  parent: { name: "BUK Design Co.", url: "https://bukdesignco.com" },
  domain: "bukbridalco.com",
  pronounced: "Book Bridal",
  est: "Est. 2026",
  tagline: "Your something blue.",
  secondary: "Something blue. Everything planned.",
  headline: "Every love story deserves its own BUK.",
  email: "hello@bukbridalco.com", // placeholder until the real inbox exists
  instagram: "@bukbridalco", // placeholder
  colors: {
    somethingBlue: "#C5EEEA",
    espresso: "#4B2E2A",
    weddingIvory: "#FAF7F2",
    champagne: "#E5D6C3",
  },
};

/**
 * Packages. `price` is null until the owner approves it — the storefront then
 * shows "Pricing announced soon" and checkout is disabled. Hosting periods and
 * any renewal charges must be filled in and shown before launch.
 */
export interface Package {
  slug: "essential" | "signature" | "bespoke";
  name: string;
  blurb: string;
  price: number | null; // whole dollars
  hostingMonthsAfterWedding: number | null;
  renewalNote: string | null;
  featured?: boolean;
  includes: string[];
}

export const PACKAGES: Package[] = [
  {
    slug: "essential",
    name: "The Essential BUK",
    blurb: "Your private planning headquarters with every core tool, dressed in one of our collections.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    includes: [
      "Headquarters dashboard you can rearrange",
      "Checklist with this-week and overdue views",
      "Budget with true costs — tax, gratuity, service and delivery fees",
      "Guest list with households, A/B/C tiers, meals and RSVPs",
      "Vendor tracker",
      "Your names, date and colours throughout",
      "Download all of your data anytime",
    ],
  },
  {
    slug: "signature",
    name: "The Signature BUK",
    blurb: "Everything in Essential plus the planning tools that keep big decisions calm.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    featured: true,
    includes: [
      "Everything in The Essential BUK",
      "Payment due dates and reminders for every vendor",
      "“What if…?” — see what more guests or a new vendor would cost before you commit",
      "Invitation strategy — capacity, waves and warnings",
      "Decision Center with “What am I forgetting?”",
      "Collaborators with roles (partner, planner, family)",
      "Custom monogram and wax seal",
    ],
  },
  {
    slug: "bespoke",
    name: "The Bespoke BUK",
    blurb: "A one-of-a-kind BUK designed with you, plus a guest website kept entirely separate from your private planning.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    includes: [
      "Everything in The Signature BUK",
      "A bespoke design collection made for you",
      "Guest website with online RSVP (coming in a later release)",
      "Custom domain (coming in a later release)",
      "Priority help from us",
    ],
  },
];

export const pricingApproved = (p: Package) => p.price !== null && p.hostingMonthsAfterWedding !== null;
