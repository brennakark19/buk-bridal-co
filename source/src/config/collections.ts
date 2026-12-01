// Design collections: pure data (fonts, colours, envelope, ornament).
// Ported from the original storefront. Applied by applyCollection() as CSS variables.
export interface Collection { slug: string; name: string; tagline: string; fonts: { display: string; script: string; body: string }; colors: Record<string, string>; ornament?: string }

export const COLLECTIONS: Collection[] = [
  {
    "slug": "old-money",
    "name": "Old Money",
    "tagline": "Timeless elegance, engraved and understated",
    "fonts": {
      "display": "Cormorant Garamond",
      "script": "Pinyon Script",
      "body": "Jost"
    },
    "colors": {
      "bg": "#efebe4",
      "paper": "#f9f7f2",
      "ink": "#2a2623",
      "muted": "#7a726a",
      "line": "#d9d2c6",
      "accent": "#5e1624",
      "accent2": "#5a5c3a",
      "envelope": "#55573a",
      "envelopeInk": "#f3ede2",
      "seal": "#6b1a28",
      "sidebar": "#2f2b27"
    },
    "ornament": "lace"
  },
  {
    "slug": "european-estate",
    "name": "European Estate",
    "tagline": "Stone villas, olive groves and candlelit courtyards",
    "fonts": {
      "display": "Bodoni Moda",
      "script": "Italianno",
      "body": "Jost"
    },
    "colors": {
      "bg": "#f1ede4",
      "paper": "#faf8f2",
      "ink": "#2d2a24",
      "muted": "#837b6e",
      "line": "#ddd5c5",
      "accent": "#7a6a3a",
      "accent2": "#8a9a7a",
      "envelope": "#c9bfa9",
      "envelopeInk": "#3a3428",
      "seal": "#9a7b3c",
      "sidebar": "#3a3428"
    },
    "ornament": "crest"
  },
  {
    "slug": "garden-party",
    "name": "Romantic Garden Party",
    "tagline": "Blush roses, soft linen and late-afternoon light",
    "fonts": {
      "display": "Cormorant Garamond",
      "script": "Great Vibes",
      "body": "Jost"
    },
    "colors": {
      "bg": "#f6eeea",
      "paper": "#fdf9f7",
      "ink": "#3a2b2b",
      "muted": "#8f7774",
      "line": "#ead9d3",
      "accent": "#b0656b",
      "accent2": "#7f9a6f",
      "envelope": "#e7cfc7",
      "envelopeInk": "#5a3a3a",
      "seal": "#b0656b",
      "sidebar": "#4a3434"
    },
    "ornament": "floral"
  },
  {
    "slug": "modern-minimal",
    "name": "Modern Minimalist",
    "tagline": "Clean lines, quiet colour, nothing extra",
    "fonts": {
      "display": "Fraunces",
      "script": "Fraunces",
      "body": "Inter"
    },
    "colors": {
      "bg": "#f5f4f1",
      "paper": "#ffffff",
      "ink": "#161616",
      "muted": "#707070",
      "line": "#e2e0dc",
      "accent": "#161616",
      "accent2": "#9c8f7a",
      "envelope": "#e8e6e1",
      "envelopeInk": "#161616",
      "seal": "#161616",
      "sidebar": "#161616"
    },
    "ornament": "none"
  },
  {
    "slug": "coastal",
    "name": "Coastal",
    "tagline": "Sea glass, sand and a breeze off the water",
    "fonts": {
      "display": "Cormorant Garamond",
      "script": "Allura",
      "body": "Jost"
    },
    "colors": {
      "bg": "#eef1f0",
      "paper": "#fafcfb",
      "ink": "#1f2d33",
      "muted": "#6d7f86",
      "line": "#d4dedd",
      "accent": "#3f6b78",
      "accent2": "#c2a878",
      "envelope": "#cfdcdb",
      "envelopeInk": "#1f2d33",
      "seal": "#3f6b78",
      "sidebar": "#1f2d33"
    },
    "ornament": "wave"
  },
  {
    "slug": "vintage-romantic",
    "name": "Vintage Romantic",
    "tagline": "Heirloom lace, dusty rose and old love letters",
    "fonts": {
      "display": "Playfair Display",
      "script": "Pinyon Script",
      "body": "Lora"
    },
    "colors": {
      "bg": "#f2e9e1",
      "paper": "#fbf6f0",
      "ink": "#3b2c2a",
      "muted": "#8a7570",
      "line": "#e3d3c8",
      "accent": "#9b5c5c",
      "accent2": "#a99a7a",
      "envelope": "#d9c2b4",
      "envelopeInk": "#3b2c2a",
      "seal": "#8a4646",
      "sidebar": "#3b2c2a"
    },
    "ornament": "lace"
  },
  {
    "slug": "black-white",
    "name": "Classic Black and White",
    "tagline": "Black tie, crisp white and a little drama",
    "fonts": {
      "display": "Playfair Display",
      "script": "Great Vibes",
      "body": "Jost"
    },
    "colors": {
      "bg": "#f4f4f2",
      "paper": "#ffffff",
      "ink": "#0f0f0f",
      "muted": "#6b6b6b",
      "line": "#dcdcd8",
      "accent": "#0f0f0f",
      "accent2": "#8a8a84",
      "envelope": "#141414",
      "envelopeInk": "#f4f4f2",
      "seal": "#f4f4f2",
      "sidebar": "#0f0f0f"
    },
    "ornament": "deco"
  },
  {
    "slug": "rustic",
    "name": "Rustic Countryside",
    "tagline": "Barn beams, wildflowers and golden fields",
    "fonts": {
      "display": "Cormorant Garamond",
      "script": "Allura",
      "body": "Lora"
    },
    "colors": {
      "bg": "#efe8dc",
      "paper": "#faf6ee",
      "ink": "#33291f",
      "muted": "#857563",
      "line": "#ddd0bc",
      "accent": "#8a5a35",
      "accent2": "#6f7a4a",
      "envelope": "#c8b393",
      "envelopeInk": "#33291f",
      "seal": "#8a5a35",
      "sidebar": "#33291f"
    },
    "ornament": "wheat"
  }
];

export const COLLECTION_FONTS = [...new Set(COLLECTIONS.flatMap((c) => [c.fonts.display, c.fonts.script, c.fonts.body]))];
