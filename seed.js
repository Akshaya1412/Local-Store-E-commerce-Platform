require("dotenv").config();
const { connectDB } = require("./config/db");
const Product = require("./models/Product");

function toSvgDataUrl(svg) {
  // Compact + encode for maximum browser compatibility
  const compact = String(svg)
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(compact)}`;
}

function svgDataUrl({ title, subtitle, hue }) {
  const safeTitle = String(title || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeSub = String(subtitle || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const h = Number.isFinite(Number(hue)) ? Number(hue) : 200;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${h} 90% 60%)" stop-opacity="0.9"/>
      <stop offset="1" stop-color="hsl(${(h + 70) % 360} 90% 60%)" stop-opacity="0.9"/>
    </linearGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="1200" height="800" fill="#0b1220"/>
  <rect x="70" y="70" width="1060" height="660" rx="36" fill="url(#g)" filter="url(#s)"/>
  <circle cx="980" cy="220" r="120" fill="rgba(255,255,255,0.18)"/>
  <circle cx="860" cy="540" r="170" fill="rgba(255,255,255,0.12)"/>
  <text x="140" y="330" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="800" font-size="64" fill="rgba(255,255,255,0.95)">${safeTitle}</text>
  <text x="140" y="400" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="600" font-size="28" fill="rgba(255,255,255,0.85)">${safeSub}</text>
  <text x="140" y="620" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="700" font-size="22" fill="rgba(255,255,255,0.80)">Local Store • Fresh • Fast</text>
</svg>`;
  return toSvgDataUrl(svg);
}

function honeySvgDataUrl() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffd166"/>
      <stop offset="1" stop-color="#fca311"/>
    </linearGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="1200" height="800" fill="#0b1220"/>
  <rect x="70" y="70" width="1060" height="660" rx="36" fill="url(#bg)" filter="url(#s)"/>

  <!-- Honey jar -->
  <g transform="translate(420 170)">
    <rect x="80" y="40" width="200" height="70" rx="18" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.35)"/>
    <rect x="60" y="110" width="240" height="360" rx="60" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.42)"/>
    <rect x="80" y="170" width="200" height="240" rx="44" fill="#ffb703" opacity="0.85"/>
    <path d="M100 210 C150 250, 210 170, 260 210 C220 260, 140 270, 100 210Z" fill="rgba(255,255,255,0.20)"/>
    <rect x="110" y="300" width="140" height="70" rx="20" fill="rgba(7,11,20,0.45)" stroke="rgba(255,255,255,0.35)"/>
    <text x="180" y="345" text-anchor="middle" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="800" font-size="26" fill="rgba(255,255,255,0.92)">HONEY</text>
  </g>

  <!-- Honey dipper -->
  <g transform="translate(250 520) rotate(-15)">
    <rect x="0" y="0" width="360" height="26" rx="13" fill="rgba(255,255,255,0.55)"/>
    <rect x="320" y="-18" width="120" height="60" rx="18" fill="rgba(255,255,255,0.45)"/>
    <path d="M400 42 C420 80, 460 78, 468 40 C452 56, 420 58, 400 42Z" fill="rgba(255,255,255,0.35)"/>
  </g>

  <text x="140" y="300" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="900" font-size="58" fill="rgba(255,255,255,0.95)">Local Honey</text>
  <text x="140" y="370" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="700" font-size="26" fill="rgba(255,255,255,0.88)">Raw • Golden • 500g</text>
</svg>`;
  return toSvgDataUrl(svg);
}

function soapSvgDataUrl() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8ec5ff"/>
      <stop offset="1" stop-color="#b8b5ff"/>
    </linearGradient>
    <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <rect width="1200" height="800" fill="#0b1220"/>
  <rect x="70" y="70" width="1060" height="660" rx="36" fill="url(#bg)" filter="url(#s)"/>

  <!-- Soap bar -->
  <g transform="translate(380 260)">
    <path d="M120 70 C140 30, 200 10, 260 20 L470 55 C520 65, 560 105, 548 150 L508 290 C496 332, 452 360, 410 352 L140 302 C88 292, 52 242, 66 192 Z"
          fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.55)" stroke-width="3"/>
    <path d="M150 110 C170 85, 220 72, 270 78 L450 98 C492 102, 520 135, 510 172 L482 268 C472 302, 438 326, 404 320 L176 286 C132 280, 104 236, 114 196 Z"
          fill="rgba(7,11,20,0.18)"/>
    <text x="305" y="220" text-anchor="middle" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="900" font-size="42" fill="rgba(255,255,255,0.92)">SOAP</text>
    <text x="305" y="262" text-anchor="middle" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="700" font-size="22" fill="rgba(255,255,255,0.82)">Handmade</text>
  </g>

  <!-- Bubbles -->
  <circle cx="220" cy="220" r="44" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.40)"/>
  <circle cx="290" cy="180" r="22" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)"/>
  <circle cx="980" cy="240" r="30" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)"/>
  <circle cx="1020" cy="300" r="54" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.40)"/>

  <text x="140" y="300" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="900" font-size="58" fill="rgba(255,255,255,0.95)">Handmade Soap</text>
  <text x="140" y="370" font-family="ui-sans-serif, system-ui, Segoe UI, Arial" font-weight="700" font-size="26" fill="rgba(255,255,255,0.88)">Natural oils • Gentle on skin</text>
</svg>`;
  return toSvgDataUrl(svg);
}

const sampleProducts = [
  {
    name: "Artisan Sourdough Bread",
    description: "Freshly baked sourdough loaf with a crisp crust and airy crumb.",
    price: 4.99,
    // Real photo (Unsplash)
    imageUrl: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=1200&q=80",
    category: "Bakery",
    tags: ["fresh", "artisan"],
    inStock: true,
    stockQty: 25
  },
  {
    name: "Local Honey (500g)",
    description: "Raw local honey sourced from nearby beekeepers.",
    price: 8.5,
    imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784eaa?auto=format&fit=crop&w=1200&q=80",
    category: "Grocery",
    tags: ["local", "organic"],
    inStock: true,
    stockQty: 40
  },
  {
    name: "Cold Brew Coffee Bottle",
    description: "Smooth, bold cold brew made from specialty beans.",
    price: 3.75,
    imageUrl: "https://images.unsplash.com/photo-1522992319-0365e5f11656?auto=format&fit=crop&w=1200&q=80",
    category: "Beverages",
    tags: ["coffee", "ready-to-drink"],
    inStock: true,
    stockQty: 60
  },
  {
    name: "Seasonal Fruit Basket",
    description: "A curated basket of seasonal fruits from local farms.",
    price: 14.99,
    imageUrl: "https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=1200&q=80",
    category: "Produce",
    tags: ["fresh", "seasonal"],
    inStock: true,
    stockQty: 10
  },
  {
    name: "Handmade Soap Bar",
    description: "Gentle, fragrant soap made with natural oils.",
    price: 5.25,
    imageUrl: "https://images.unsplash.com/photo-1601211856847-4c3a1f7b9f88?auto=format&fit=crop&w=1200&q=80",
    category: "Personal Care",
    tags: ["handmade", "natural"],
    inStock: true,
    stockQty: 35
  }
];

async function seed() {
  await connectDB(process.env.MONGODB_URI);

  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);

  // eslint-disable-next-line no-console
  console.log(`Seeded ${sampleProducts.length} products.`);
  process.exit(0);
}

seed().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", e);
  process.exit(1);
});


