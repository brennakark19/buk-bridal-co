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
    blurb: "Your private planning headquarters, dressed in one of our design collections.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    includes: [
      "Your private wedding planner",
      "Checklist, budget with true costs, guests and vendors",
      "Payment due dates and reminders",
      "Your names, date and colours throughout",
      "Download all of your data anytime",
    ],
  },
  {
    slug: "signature",
    name: "The Signature BUK",
    blurb: "The planner plus a beautiful wedding website for your guests, built for you.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    featured: true,
    includes: [
      "Everything in The Essential BUK",
      "A wedding website for your guests — schedule, travel, FAQ",
      "Online RSVPs that flow into your guest list",
      "Your registry page, with all your registries in one place",
      "Collaborators: partner, planner and family",
      "Custom monogram and wax seal",
    ],
  },
  {
    slug: "bespoke",
    name: "The Bespoke BUK",
    blurb: "A one-of-a-kind design made with you, for a planner and website that feel like nothing else.",
    price: null,
    hostingMonthsAfterWedding: null,
    renewalNote: null,
    includes: [
      "Everything in The Signature BUK",
      "A bespoke design collection made just for you",
      "Your own web address (e.g. eleanorandjames.com)",
      "Help setting up your guest list and details",
      "Priority help from us",
    ],
  },
];

export const pricingApproved = (p: Package) => p.price !== null && p.hostingMonthsAfterWedding !== null;
