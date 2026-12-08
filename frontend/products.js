// Single source of truth for all Crotech Store products.
// Both the shop listing (index.html / app.js) and the product detail page (product.html / product.js)
// read directly from this PRODUCTS array.

const CROTECH_PRODUCTS = [
  {
    id: 1,
    slug: "everyday-tote-bag",
    name: "Everyday Tote Bag",
    category_id: 1,
    category: "Bags",
    price: 2499,
    stock: 12,
    rating: 4.9,
    reviewCount: 25,
    featured: true,
    is_featured: true,
    images: [
      "Images/cream-crochet-tote-bag.jpg",
      "Images/cream-crochet-bag.jpg",
      "Images/hero-image.jpg"
    ],
    colors: [],
    sizes: [],
    description:
      "A clean, practical hand-crocheted tote woven from durable soft cotton cord for effortless everyday carry.",
    details: [
      "100% hand-crocheted from heavyweight natural cotton yarn",
      "Reinforced braided handles designed for comfortable shoulder or hand carry",
      "Spacious interior fits a tablet, notebook, wallet, and daily essentials",
      "Structured ribbed base helps the tote keep its sculpted silhouette",
      "Crafted in small batches in our Crotech handmade studio"
    ],
    care: [
      "Spot clean gently with cool water and a mild soap.",
      "For deeper cleaning, hand wash cold without wringing.",
      "Reshape while damp and dry flat away from direct heat.",
      "Store stuffed lightly with tissue paper to preserve shape."
    ],
    shipping: [
      "Handmade & packed within 2–3 business days.",
      "Complimentary nationwide shipping on orders over Rs. 5,000.",
      "Standard delivery arrives in 3–5 business days across Pakistan.",
      "Easy 7-day exchanges or returns for unused items in original packaging."
    ]
  },
  {
    id: 2,
    slug: "classic-backpack",
    name: "Classic Backpack",
    category_id: 1,
    category: "Bags",
    price: 3999,
    stock: 8,
    featured: true,
    is_featured: true,
    images: [
      "Images/cream-crochet-bag.jpg",
      "Images/cream-crochet-tote-bag.jpg",
      "Images/floral-shoulder-bag.jpg"
    ],
    colors: [],
    sizes: [],
    description:
      "A roomy artisanal crochet carryall designed for work, university, and unhurried weekend travel.",
    details: [
      "Dense textured crochet stitch for lasting everyday strength",
      "Soft inner fabric lining to keep small accessories secure",
      "Comfortable wide straps distribute weight evenly",
      "Generous main compartment suitable for books and daily gear",
      "Finished by hand with neat artisanal edge binding"
    ],
    care: [
      "Wipe surface dust with a soft dry cloth or lint roller.",
      "Hand wash gently in cold water with mild detergent if needed.",
      "Press excess water out in a clean towel — never tumble dry.",
      "Air dry flat in shade to protect yarn color and fiber softness."
    ],
    shipping: [
      "Dispatched in protective keepsake packaging within 2–3 business days.",
      "Complimentary shipping on all orders above Rs. 5,000.",
      "Tracked courier delivery within 3–5 working days.",
      "7-day hassle-free return or exchange on unworn pieces."
    ]
  },
  {
    id: 3,
    slug: "minimal-crossbody-bag",
    name: "Minimal Crossbody Bag",
    category_id: 1,
    category: "Bags",
    price: 2899,
    stock: 10,
    featured: false,
    is_featured: false,
    images: [
      "Images/rose-bag.jpg",
      "Images/floral-shoulder-bag.jpg",
      "Images/cream-crochet-bag.jpg"
    ],
    colors: [],
    sizes: [],
    description:
      "A compact handcrafted crossbody pouch embellished with delicate raised crochet roses for daily outings.",
    details: [
      "Hand-stitched 3D rose motifs with botanical green leaf accents",
      "Secure top button-flap closure keeps phone and keys tucked safely",
      "Braided crochet strap designed for crossbody or shoulder styling",
      "Lightweight yet sturdy cotton weave that holds its crisp rectangular shape",
      "Pairs effortlessly with both traditional wear and casual street looks"
    ],
    care: [
      "Spot clean carefully around the raised floral embroidery.",
      "Hand wash cold only when necessary using mild soap.",
      "Dry flat on a towel and fluff the rose petals gently while damp.",
      "Avoid snagging on sharp jewelry or rough surfaces."
    ],
    shipping: [
      "Wrapped in earth-toned tissue and shipped within 2–3 business days.",
      "Free shipping on orders over Rs. 5,000.",
      "Delivered nationwide in 3–5 business days.",
      "7-day returns or exchanges for unused items with tags intact."
    ]
  },
  {
    id: 4,
    slug: "cozy-knit-sweater",
    name: "Cozy Knit Sweater",
    category_id: 2,
    category: "Sweaters",
    price: 4599,
    stock: 7,
    featured: true,
    is_featured: true,
    images: [
      "Images/Crochet Rose Cardigan.jpg",
      "Images/Crochet Vest.jpg"
    ],
    colors: [],
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "A soft, hand-finished knit sweater crafted for crisp mornings, golden afternoons, and cozy layered warmth.",
    details: [
      "Breathable, ultra-soft combed cotton-blend yarn that feels gentle on skin",
      "Relaxed drop-shoulder silhouette made for effortless layering",
      "Ribbed neckline, cuffs, and hem maintain shape wear after wear",
      "Hand-finished seams and artisanal botanical stitch accents",
      "Individually inspected in our studio before wrapping"
    ],
    care: [
      "Hand wash cold inside-out using gentle wool or knitwear wash.",
      "Do not bleach, wring, or hang wet knitwear.",
      "Lay flat on a clean dry towel to air dry naturally.",
      "Fold neatly on a shelf rather than hanging to prevent stretching."
    ],
    shipping: [
      "Ships carefully folded in breathable keepsake packaging in 2–3 business days.",
      "Free nationwide shipping on orders over Rs. 5,000.",
      "Estimated delivery time: 3–5 business days.",
      "7-day size exchange or return on unworn knitwear."
    ]
  },
  {
    id: 5,
    slug: "classic-crewneck",
    name: "Classic Crewneck",
    category_id: 2,
    category: "Sweaters",
    price: 3799,
    stock: 9,
    featured: false,
    is_featured: false,
    images: [
      "Images/Crochet Vest.jpg",
      "Images/Crochet Rose Cardigan.jpg"
    ],
    colors: [],
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "An easy-to-style open-stitch crochet knit layer with handcrafted tassel ties for timeless everyday comfort.",
    details: [
      "Airy, tactile crochet stitch pattern ideal for transitional weather",
      "Hand-twisted braided ties finished with soft yarn tassels",
      "Thoughtfully tailored armhole and hem edges for clean layering",
      "Crafted from medium-weight, non-itch soft yarn",
      "Small-batch handmade piece with unique artisanal texture"
    ],
    care: [
      "Hand wash gently in cool water with mild detergent.",
      "Squeeze out water gently inside a towel without twisting.",
      "Lay flat to dry and comb tassels lightly with fingers.",
      "Store folded flat away from sharp fasteners."
    ],
    shipping: [
      "Packed with care and dispatched within 2–3 business days.",
      "Complimentary shipping on orders above Rs. 5,000.",
      "Standard delivery in 3–5 business days.",
      "7-day exchange or return window for unworn garments."
    ]
  },
  {
    id: 6,
    slug: "relaxed-cardigan",
    name: "Relaxed Cardigan",
    category_id: 2,
    category: "Sweaters",
    price: 4999,
    stock: 5,
    featured: false,
    is_featured: false,
    images: [
      "Images/Crochet Rose Cardigan.jpg",
      "Images/Crochet Vest.jpg"
    ],
    colors: [],
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "A relaxed heirloom crochet cardigan adorned with hand-stitched crimson roses and ribbed cuffs for effortless charm.",
    details: [
      "Signature hand-crocheted ivory cardigan with raised rose appliqués",
      "Cozy open-front silhouette with ribbed placket, cuffs, and waist hem",
      "Plush medium-chunky yarn delivers warmth without heavy bulk",
      "Each rose motif is individually stitched by hand",
      "Limited small-batch studio release"
    ],
    care: [
      "Hand wash cold gently using mild knitwear detergent.",
      "Press gently in a towel to remove water — never wring or tumble dry.",
      "Reshape sleeves and lay flat to air dry completely.",
      "Store folded to keep shoulders and knit structure intact."
    ],
    shipping: [
      "Wrapped in boutique tissue and shipped within 2–3 business days.",
      "Free shipping on orders over Rs. 5,000.",
      "Delivered within 3–5 working days nationwide.",
      "7-day returns and exchanges for unused items."
    ]
  }
];

const CROTECH_CATEGORIES = [
  { id: 1, name: "Bags", slug: "bags" },
  { id: 2, name: "Sweaters", slug: "sweaters" }
];

window.PRODUCTS = CROTECH_PRODUCTS.map(item => ({
  ...item,
  image_url: item.images[0]
}));

window.CROTECH_CATEGORIES = CROTECH_CATEGORIES;

window.CROTECH_CONFIG = {
  API:
    window.location.protocol.startsWith("http") && window.location.port === "8000"
      ? "/api"
      : "http://127.0.0.1:8000/api",
  FALLBACK_IMAGE: "Images/cream-crochet-tote-bag.jpg",
  CART_KEY: "crotech_cart_v1",
  SCROLL_KEY: "crotech_shop_scroll"
};

window.crotechFormatPrice = function formatPrice(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
};

function isCleanRoutingEnvironment() {
  return (
    window.location.protocol.startsWith("http") &&
    (window.location.port === "8000" || window.location.port === "") &&
    !/\/[^/]+\.html$/i.test(window.location.pathname)
  );
}

window.crotechGetProductUrl = function getProductUrl(slug) {
  if (isCleanRoutingEnvironment()) {
    return `/product/${encodeURIComponent(slug)}`;
  }
  return `product.html?slug=${encodeURIComponent(slug)}`;
};

window.crotechGetShopUrl = function getShopUrl(hash = "#shop") {
  if (isCleanRoutingEnvironment()) {
    return `/${hash}`;
  }
  return `index.html${hash}`;
};

window.crotechLoadCart = function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(window.CROTECH_CONFIG.CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(entry => {
        const baseProduct = window.PRODUCTS.find(p => p.id === entry.productId);
        if (!baseProduct) return null;
        return {
          key: entry.key || `${baseProduct.id}`,
          product: baseProduct,
          quantity: Math.max(1, Number(entry.quantity) || 1),
          color: entry.color || null,
          size: entry.size || null
        };
      })
      .filter(Boolean);
  } catch (_) {
    return [];
  }
};

window.crotechSaveCart = function saveCartToStorage(cartItems) {
  try {
    const compact = cartItems.map(item => ({
      key: item.key || `${item.product.id}`,
      productId: item.product.id,
      quantity: item.quantity,
      color: item.color || null,
      size: item.size || null
    }));
    localStorage.setItem(window.CROTECH_CONFIG.CART_KEY, JSON.stringify(compact));
  } catch (_) {
    // Ignore storage restrictions
  }
};
