/**
 * Tanya Agency — Editable Business, Brand, Catalog & Warehouse Configuration
 * ---------------------------------------------------------------------------
 * Update business info, wholesale pack sizes (SKUs), product images, or
 * warehouse photos right here. No build step needed — save and redeploy.
 *
 * Pack sizes note:
 * - Beverage SKUs: 200ml RGB Crate, 250ml PET, 750ml PET, 2L PET
 * - Red Bull SKU:  250ml Can (Tray of 24)
 * - Trimurti SKUs: Marked cleanly as 20kg Bag / 40kg Bag below.
 *   Edit any item's `packSizes` array whenever exact bag weights change
 *   (for example: 10kg Bag, 25kg Bag, or 50kg Bag).
 */

window.TANYA_CONFIG = {
  businessName: "Tanya Agency",
  businessNameHi: "तान्या एजेंसी",
  siteUrl: "https://tanya-agency-website.vercel.app/",
  phoneDisplay: "9557495828",
  phoneHref: "tel:+919557495828",
  whatsappNumber: "919557495828",
  // Leave blank to hide email from public HTML & JSON-LD (visitors use Call/WhatsApp).
  // Add a dedicated business email later (e.g. "sales@yourdomain.com") to show it automatically.
  email: "",
  mapsUrl: "https://maps.app.goo.gl/rcnekM3DYBApqjBEA?g_st=ac",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=PR+Inter+College+Amanpur+Road+Sidhpura+Kasganj+Uttar+Pradesh+207246&t=&z=15&ie=UTF8&iwloc=&output=embed",
  /**
   * Editable Top Announcement Strip
   * Set `enabled: false` anytime to hide the bar without touching HTML.
   */
  announcement: {
    enabled: true,
    textEn:
      "Daily wholesale & event bulk orders open (8 AM – 8 PM) across Sidhpura, Kasganj & nearby markets.",
    textHi:
      "सिढ़पुरा, कासगंज व आसपास के बाजारों में थोक व शादी/इवेंट बल्क ऑर्डर रोज़ सुबह 8 से रात 8 बजे तक खुले हैं।",
    ctaEn: "Build Order List",
    ctaHi: "ऑर्डर लिस्ट बनाएं",
    ctaTarget: "#products",
  },
  /**
   * Seasonal Festive Theme — One-Flag Toggle
   * Flip `enabled: false` anytime to turn off the entire Christmas & New Year theme.
   */
  festiveTheme: {
    enabled: true,
    snowfall: true,
    santaAccents: true,
    festiveLights: true,
    yearLabel: "2027",
  },
  address: {
    street: "Amanpur Road, near PR Inter College",
    locality: "Sidhpura",
    district: "Kasganj",
    region: "Uttar Pradesh",
    regionShort: "UP",
    postalCode: "207246",
    country: "IN",
    fullEn: "Amanpur Road, near PR Inter College, Sidhpura, Kasganj, UP - 207246",
    fullHi: "अमनपुर रोड, पी.आर. इंटर कॉलेज के पास, सिढ़पुरा, कासगंज, उ.प्र. - 207246",
  },
  hours: {
    openHourIST: 8,
    closeHourIST: 20,
    en: "Monday - Sunday, 8:00 AM - 8:00 PM",
    hi: "सोमवार - रविवार, सुबह 8:00 बजे - रात 8:00 बजे",
  },
  serviceAreas: [
    { en: "Sidhpura", hi: "सिढ़पुरा" },
    { en: "Kasganj", hi: "कासगंज" },
    { en: "Patiyali", hi: "पटियाली" },
    { en: "Ganjdundwara", hi: "गंजडुंडवारा" },
    { en: "Sahawar", hi: "सहावर" },
    { en: "Amanpur", hi: "अमनपुर" },
    { en: "& nearby markets", hi: "एवं आसपास के बाजार" },
  ],
};

/**
 * Concise Brand Trust Highlights (no duplicated product grids).
 * Clicking a card's button jumps to the single catalog below and filters it.
 */
window.TANYA_BRANDS = [
  {
    id: "coca-cola",
    theme: "red",
    filterKey: "coca-cola",
    statValue: "25",
    statSuffix: "+",
    statLabelEn: "Years Distribution",
    statLabelHi: "वर्षों का अनुभव",
    eyebrowEn: "COCA-COLA DISTRIBUTION",
    eyebrowHi: "कोका-कोला डिस्ट्रीब्यूशन",
    titleEn: "25 Years of Coca-Cola Distribution",
    titleHi: "कोका-कोला डिस्ट्रीब्यूशन के 25 साल",
    segmentEn: "For Retailers, Food Outlets & Events",
    segmentHi: "किराना दुकानों, फूड आउटलेट्स व आयोजनों के लिए",
    descriptionEn:
      "6 trusted beverage brands supplied in wholesale crates and PET cases for local shops, dhabas, caterers, and wedding/event orders.",
    descriptionHi:
      "लोकल दुकानों, ढाबों, कैटरर्स और शादी/पार्टी ऑर्डर के लिए क्रेट और PET केस में 6 लोकप्रिय कोल्ड ड्रिंक ब्रांड।",
    countEn: "6 Products",
    countHi: "6 उत्पाद",
    watermarkUrl:
      "https://upload.wikimedia.org/wikipedia/commons/c/ce/Coca-Cola_logo.svg",
    watermarkClass: "coca",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/c/ce/Coca-Cola_logo.svg",
    logoAlt: "Coca-Cola logo",
    ctaEn: "View Coca-Cola Range",
    ctaHi: "कोका-कोला रेंज देखें",
  },
  {
    id: "red-bull",
    theme: "navy",
    filterKey: "red-bull",
    statValue: "2026",
    statSuffix: "",
    statLabelEn: "Started Distribution",
    statLabelHi: "सप्लाई शुरू",
    eyebrowEn: "RED BULL DISTRIBUTION",
    eyebrowHi: "रेड बुल डिस्ट्रीब्यूशन",
    titleEn: "Red Bull Wholesale Distribution",
    titleHi: "रेड बुल होलसेल डिस्ट्रीब्यूशन",
    segmentEn: "For Retailers, Food Outlets & Events",
    segmentHi: "रिटेलर्स, फूड आउटलेट्स व आयोजनों के लिए",
    descriptionEn:
      "Fresh Red Bull 250ml cans in wholesale trays of 24, serving kirana stores, cafes, restaurants, gyms, and event organizers.",
    descriptionHi:
      "किराना स्टोर, कैफे, रेस्टोरेंट और इवेंट आयोजकों के लिए 24 कैन की ट्रे में ताज़ा रेड बुल एनर्जी ड्रिंक।",
    countEn: "1 Product",
    countHi: "1 उत्पाद",
    watermarkUrl:
      "https://kwx34f0sv48hjozz.public.blob.vercel-storage.com/wordmark/redbull.com/1ce76872e8e47155144c8794cc597225.svg",
    watermarkClass: "redbull",
    logoUrl:
      "https://upload.wikimedia.org/wikipedia/commons/9/91/Logo_of_Red_bull.svg",
    logoAlt: "Red Bull logo",
    ctaEn: "View Red Bull",
    ctaHi: "रेड बुल देखें",
  },
  {
    id: "trimurti",
    theme: "green",
    filterKey: "trimurti",
    statValue: "6",
    statSuffix: "+",
    statLabelEn: "Years Partnership",
    statLabelHi: "वर्षों की सप्लाई",
    eyebrowEn: "TRIMURTI BUILDING PRODUCTS",
    eyebrowHi: "त्रिमूर्ति बिल्डिंग प्रोडक्ट्स",
    titleEn: "6 Years with Trimurti Products",
    titleHi: "त्रिमूर्ति प्रोडक्ट्स के साथ 6 साल",
    segmentEn: "For Contractors & Hardware Stores",
    segmentHi: "ठेकेदारों व हार्डवेयर स्टोर्स के लिए",
    descriptionEn:
      "Wall Putty, POP, White Cement, Tile Adhesive, and White Wash in bulk bags for contractors, masons, painters, and hardware dealers.",
    descriptionHi:
      "ठेकेदारों, राजमिस्त्रियों, पेंटरों और हार्डवेयर दुकानदारों के लिए वॉल पुट्टी, POP, व्हाइट सीमेंट, टाइल एडहेसिव व व्हाइट वॉश।",
    countEn: "5 Products",
    countHi: "5 उत्पाद",
    watermarkUrl:
      "https://cdn.brandfetch.io/idjM8r48Qa/w/1157/h/650/theme/dark/logo.png?c=1bxid64Mup7aczewSAYMX&t=1769089947362",
    watermarkClass: "trimurti",
    logoUrl:
      "https://msmemart.com/upload/memberprofiles/169365547499816927.jpg",
    logoAlt: "Trimurti Wall Care Products logo",
    ctaEn: "View Trimurti Range",
    ctaHi: "त्रिमूर्ति रेंज देखें",
  },
];

/**
 * Reusable pack-size presets (edit once to update an entire brand).
 */
const COCA_COLA_PACKS = [
  { label: "200ml RGB Crate", labelHi: "200ml RGB क्रेट", unitEn: "Crates", unitHi: "क्रेट" },
  { label: "250ml PET", labelHi: "250ml PET", unitEn: "Cases", unitHi: "केस" },
  { label: "750ml PET", labelHi: "750ml PET", unitEn: "Cases", unitHi: "केस" },
  { label: "2L PET", labelHi: "2L PET", unitEn: "Cases", unitHi: "केस" },
];

const RED_BULL_PACKS = [
  { label: "250ml Can (Tray of 24)", labelHi: "250ml कैन (24 की ट्रे)", unitEn: "Trays", unitHi: "ट्रे" },
];

/* Trimurti bag & pack presets — update exact weights per product below anytime */
const PACK_1KG = { label: "1kg Pack", labelHi: "1kg पैक", unitEn: "Packs", unitHi: "पैक" };
const PACK_5KG_BAG = { label: "5kg Bag", labelHi: "5kg बोरा", unitEn: "Bags", unitHi: "बोरे" };
const PACK_20KG_BAG = { label: "20kg Bag", labelHi: "20kg बोरा", unitEn: "Bags", unitHi: "बोरे" };
const PACK_25KG_BAG = { label: "25kg Bag", labelHi: "25kg बोरा", unitEn: "Bags", unitHi: "बोरे" };
const PACK_40KG_BAG = { label: "40kg Bag", labelHi: "40kg बोरा", unitEn: "Bags", unitHi: "बोरे" };

/**
 * Single Source of Truth for All 12 Wholesale Products.
 * Each product belongs to one filter category: "coca-cola" | "red-bull" | "trimurti"
 */
window.TANYA_PRODUCTS = [
  /* -------------------- Coca-Cola Beverages (6) -------------------- */
  {
    id: "coca-cola",
    category: "coca-cola",
    segment: "beverage",
    name: "Coca-Cola",
    nameHi: "कोका-कोला",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#c90000",
    fallbackTag: "CC",
    image: "https://pngimg.com/d/coca_cola_PNG8917.png",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "Classic Coca-Cola available for wholesale dispatch from Sidhpura. Ideal for kirana shops, food outlets, restaurants, and wedding/event supply.",
    modalDescHi:
      "सिढ़पुरा से थोक सप्लाई में क्लासिक कोका-कोला उपलब्ध। किराना दुकानों, फूड आउटलेट्स, रेस्टोरेंट और शादी/पार्टी ऑर्डर के लिए उपयुक्त।",
  },
  {
    id: "thums-up",
    category: "coca-cola",
    segment: "beverage",
    name: "Thums Up",
    nameHi: "थम्स अप",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#c90000",
    fallbackTag: "TU",
    image: "assets/products/thums-up.png",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "High-demand Thums Up wholesale crates and PET cases supplied to retailers, dhabas, caterers, and event bookings in Sidhpura and nearby markets.",
    modalDescHi:
      "सिढ़पुरा और आसपास के बाजारों में रिटेलर्स, ढाबों, कैटरर्स और इवेंट बुकिंग के लिए हाई-डिमांड थम्स अप क्रेट व PET केस।",
  },
  {
    id: "sprite",
    category: "coca-cola",
    segment: "beverage",
    name: "Sprite",
    nameHi: "स्प्राइट",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#16803d",
    fallbackTag: "SP",
    image:
      "https://www.vishalmegamart.com/on/demandware.static/-/Sites-vmm-fmcg-master-catalog/default/dw768c4179/images/large/1310014961.jpg",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "Sprite lemon-lime beverage supplied in wholesale crates and PET cases for retail shops, fast-food outlets, and bulk event orders.",
    modalDescHi:
      "रिटेल दुकानों, फास्ट-फूड आउटलेट्स और बल्क इवेंट ऑर्डर के लिए थोक क्रेट व PET केस में स्प्राइट उपलब्ध।",
  },
  {
    id: "fanta",
    category: "coca-cola",
    segment: "beverage",
    name: "Fanta",
    nameHi: "फैंटा",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#d95b00",
    fallbackTag: "FA",
    image:
      "https://cdn.grofers.com/cdn-cgi/image/f%3Dauto%2Cfit%3Dscale-down%2Cq%3D70%2Cmetadata%3Dnone%2Cw%3D1080/da/cms-assets/cms/product/rc-upload-1772682797673-145.png?bg_token=color.background.quaternary",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "Fanta orange beverage stocked for wholesale distribution to retailers, sweets/snacks shops, and family events across Kasganj district.",
    modalDescHi:
      "कासगंज जिले में रिटेलर्स, मिठाई/नाश्ता दुकानों और पारिवारिक आयोजनों के लिए थोक स्टॉक में फैंटा ऑरेंज।",
  },
  {
    id: "limca",
    category: "coca-cola",
    segment: "beverage",
    name: "Limca",
    nameHi: "लिम्का",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#0d7c66",
    fallbackTag: "LI",
    image: "assets/products/limca.jpg",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "Refreshing Limca wholesale packs ready for seasonal peaks, kirana shops, food counters, and wedding catering across nearby markets.",
    modalDescHi:
      "गर्मी के सीजन, किराना दुकानों, फूड काउंटर्स और शादी कैटरिंग के लिए थोक पैक में ताज़गी भरा लिम्का।",
  },
  {
    id: "maaza",
    category: "coca-cola",
    segment: "beverage",
    name: "Maaza",
    nameHi: "माज़ा",
    brandLabelEn: "Coca-Cola",
    brandLabelHi: "कोका-कोला",
    accent: "#d18700",
    fallbackTag: "MZ",
    image:
      "https://www.starquik.com/cdn/shop/files/SQ105002_FOP_a82b4638-54be-4ec2-b184-e9f1d1856dd4.jpg?v=1776846191",
    packSizes: COCA_COLA_PACKS,
    modalDescEn:
      "Maaza mango drink available in wholesale crates and PET cases for shops, bakeries, restaurants, and bulk celebration supply.",
    modalDescHi:
      "दुकानों, बेकरी, रेस्टोरेंट और शादी/समारोहों के थोक ऑर्डर के लिए क्रेट व PET केस में माज़ा मैंगो ड्रिंक।",
  },

  /* -------------------- Red Bull Energy Drink (1) -------------------- */
  {
    id: "red-bull-energy-drink",
    category: "red-bull",
    segment: "beverage",
    name: "Red Bull Energy Drink",
    nameHi: "रेड बुल एनर्जी ड्रिंक",
    brandLabelEn: "Red Bull",
    brandLabelHi: "रेड बुल",
    accent: "#071d52",
    fallbackTag: "RB",
    image:
      "https://images.apollo247.in/pub/media/catalog/product/R/E/RED0287_2_1.jpg",
    packSizes: RED_BULL_PACKS,
    modalDescEn:
      "Authentic Red Bull Energy Drink supplied in 250ml cans (tray of 24) for retailers, cafes, food outlets, gyms, and event organizers.",
    modalDescHi:
      "रिटेलर्स, कैफे, फूड आउटलेट्स, जिम और इवेंट आयोजकों के लिए असली रेड बुल एनर्जी ड्रिंक 250ml कैन (24 की ट्रे) में उपलब्ध।",
  },

  /* -------------------- Trimurti Building Products (5) -------------------- */
  /* Tip: Adjust individual `packSizes` weights below anytime (e.g. 1kg, 5kg, 20kg, 25kg, 40kg). */
  {
    id: "trimurti-wall-putty",
    category: "trimurti",
    segment: "building",
    name: "Trimurti Wall Putty",
    nameHi: "त्रिमूर्ति वॉल पुट्टी",
    brandLabelEn: "Trimurti",
    brandLabelHi: "त्रिमूर्ति",
    accent: "#0b6d43",
    fallbackTag: "WP",
    image:
      "https://cpimg.tistatic.com/9059685/b/9/trimurti-20-kg-expert-wall-putty.jpg",
    packSizes: [PACK_20KG_BAG, PACK_40KG_BAG],
    modalDescEn:
      "Smooth-finish Trimurti Wall Putty supplied in wholesale 20kg and 40kg bags for hardware dealers, painting contractors, and residential/commercial site projects.",
    modalDescHi:
      "हार्डवेयर दुकानदारों, पेंटिंग ठेकेदारों और मकान/बिल्डिंग प्रोजेक्ट्स के लिए थोक 20kg और 40kg बोरों में त्रिमूर्ति वॉल पुट्टी उपलब्ध।",
  },
  {
    id: "trimurti-pop",
    category: "trimurti",
    segment: "building",
    name: "Trimurti POP",
    nameHi: "त्रिमूर्ति POP (प्लास्टर ऑफ पेरिस)",
    brandLabelEn: "Trimurti",
    brandLabelHi: "त्रिमूर्ति",
    accent: "#0b6d43",
    fallbackTag: "POP",
    image: "https://cpimg.tistatic.com/09766315/b/6/extra-09766315.jpeg",
    packSizes: [PACK_25KG_BAG],
    modalDescEn:
      "High-whiteness Trimurti Plaster of Paris (POP) in 25kg bags for false ceilings, wall finishing, and cornice work. Backed by 6 years of Trimurti supply.",
    modalDescHi:
      "फॉल सीलिंग, दीवार फिनिशिंग और कॉर्निस काम के लिए 25kg बोरों में उच्च सफेदी वाला त्रिमूर्ति POP। 6 वर्षों की विश्वसनीय थोक सप्लाई।",
  },
  {
    id: "trimurti-white-cement",
    category: "trimurti",
    segment: "building",
    name: "Trimurti White Cement",
    nameHi: "त्रिमूर्ति व्हाइट सीमेंट",
    brandLabelEn: "Trimurti",
    brandLabelHi: "त्रिमूर्ति",
    accent: "#0b6d43",
    fallbackTag: "WC",
    image:
      "https://cpimg.tistatic.com/9810529/b/8/trimurti-50-kg-decorative-white-cement.jpeg",
    packSizes: [PACK_1KG, PACK_5KG_BAG, PACK_25KG_BAG],
    modalDescEn:
      "Decorative Trimurti White Cement stocked in 1kg packs, 5kg bags, and 25kg bags for contractors, masons, and hardware stores across Sidhpura and nearby markets.",
    modalDescHi:
      "सिढ़पुरा व आसपास के बाजारों में ठेकेदारों, राजमिस्त्रियों और हार्डवेयर स्टोर्स के लिए 1kg पैक, 5kg बोरा और 25kg बोरों में त्रिमूर्ति व्हाइट सीमेंट।",
  },
  {
    id: "trimurti-tile-adhesive",
    category: "trimurti",
    segment: "building",
    name: "Trimurti Tile Adhesive",
    nameHi: "त्रिमूर्ति टाइल एडहेसिव",
    brandLabelEn: "Trimurti",
    brandLabelHi: "त्रिमूर्ति",
    accent: "#0b6d43",
    fallbackTag: "TA",
    image: "https://cpimg.tistatic.com/10435524/b/5/extra-10435524.jpeg",
    packSizes: [PACK_20KG_BAG],
    modalDescEn:
      "Strong-bond Trimurti Tile Adhesive in 20kg bags for floor and wall tile fixing. Ready for bulk orders from contractors, builders, and hardware dealers.",
    modalDescHi:
      "फर्श और दीवार टाइल फिटिंग के लिए मजबूत पकड़ वाला त्रिमूर्ति टाइल एडहेसिव 20kg बोरों में उपलब्ध। ठेकेदारों, बिल्डरों व हार्डवेयर डीलरों के लिए।",
  },
  {
    id: "trimurti-white-wash",
    category: "trimurti",
    segment: "building",
    name: "Trimurti White Wash",
    nameHi: "त्रिमूर्ति व्हाइट वॉश",
    brandLabelEn: "Trimurti",
    brandLabelHi: "त्रिमूर्ति",
    accent: "#0b6d43",
    fallbackTag: "WW",
    image:
      "https://cpimg.tistatic.com/11711319/b/4/Trimurti-10Kg-Pearl-White-Wash.png",
    packSizes: [PACK_5KG_BAG, PACK_20KG_BAG],
    modalDescEn:
      "Bright-coverage Trimurti White Wash in 5kg and 20kg bags for hardware stores, painters, and seasonal bulk requirements.",
    modalDescHi:
      "हार्डवेयर स्टोर्स, पेंटरों और सीजनल थोक ज़रूरतों के लिए 5kg और 20kg बोरों में चमकदार कवरेज वाला त्रिमूर्ति व्हाइट वॉश उपलब्ध।",
  },
];

/**
 * Warehouse & Supply Highlights (Auto-upgrades to real photos!)
 * ---------------------------------------------------------------------------
 * When `photoSrc` is empty, finished wholesale capability cards are shown.
 * HOW TO ADD REAL GODOWN PHOTOS LATER:
 * 1. Drop your .jpg / .webp photos inside `/assets/warehouse/`
 *    (recommended: 4:3 landscape, ~800x600px, under 350 KB each).
 * 2. Uncomment the `photoSrc` line on each card below.
 */
window.TANYA_WAREHOUSE = [
  {
    id: "ready-stock",
    icon: "crates",
    accent: "#c90000",
    badgeEn: "Inventory",
    badgeHi: "स्टॉक",
    statTagEn: "Beverages & Building",
    statTagHi: "कोल्ड ड्रिंक व बिल्डिंग",
    titleEn: "Ready Stock",
    titleHi: "हमेशा तैयार स्टॉक",
    captionEn:
      "Regular fresh inventory of Coca-Cola crates, PET cases, Red Bull trays, and Trimurti bags stocked daily at our Sidhpura godown.",
    captionHi:
      "सिढ़पुरा गोदाम में कोका-कोला क्रेट, PET केस, रेड बुल ट्रे और त्रिमूर्ति बोरों का ताज़ा और नियमित स्टॉक।",
    fileHint: "assets/warehouse/godown-exterior.jpg",
    photoSrc: "", // photoSrc: "assets/warehouse/godown-exterior.jpg",
  },
  {
    id: "direct-wholesale",
    icon: "warehouse",
    accent: "#9c0000",
    badgeEn: "Pricing",
    badgeHi: "होलसेल रेट",
    statTagEn: "25+ Yrs Experience",
    statTagHi: "25+ साल का अनुभव",
    titleEn: "Direct Wholesale Supply",
    titleHi: "सीधी थोक सप्लाई",
    captionEn:
      "Fair trade rates and dependable bulk allocation for kirana shops, food outlets, event bookings, contractors, and hardware dealers.",
    captionHi:
      "किराना दुकानों, फूड आउटलेट्स, शादी/इवेंट बुकिंग, ठेकेदारों और हार्डवेयर डीलरों के लिए सही व्यापारिक रेट पर सीधी सप्लाई।",
    fileHint: "assets/warehouse/coca-cola-stock.jpg",
    photoSrc: "", // photoSrc: "assets/warehouse/coca-cola-stock.jpg",
  },
  {
    id: "local-delivery",
    icon: "truck",
    accent: "#071d52",
    badgeEn: "Dispatch",
    badgeHi: "डिलीवरी",
    statTagEn: "6+ Nearby Markets",
    statTagHi: "6+ आसपास के बाजार",
    titleEn: "Local Delivery Support",
    titleHi: "लोकल डिलीवरी व पिकअप",
    captionEn:
      "Convenient pickup at Amanpur Road plus route-based delivery support across Sidhpura, Kasganj, Patiyali, Ganjdundwara, Sahawar & Amanpur.",
    captionHi:
      "अमनपुर रोड गोदाम से आसान पिकअप के साथ सिढ़पुरा, कासगंज, पटियाली, गंजडुंडवारा, सहावर व अमनपुर तक डिलीवरी सुविधा।",
    fileHint: "assets/warehouse/red-bull-trays.jpg",
    photoSrc: "", // photoSrc: "assets/warehouse/red-bull-trays.jpg",
  },
  {
    id: "genuine-billing",
    icon: "shield",
    accent: "#0b6d43",
    badgeEn: "Assurance",
    badgeHi: "भरोसा",
    statTagEn: "Sealed & Billed",
    statTagHi: "असली माल व बिल",
    titleEn: "Genuine Brand Billing",
    titleHi: "असली ब्रांड व पक्का बिल",
    captionEn:
      "100% factory-sealed, authentic products with transparent wholesale billing backed by decades of local market reputation.",
    captionHi:
      "100% कंपनी से सील-बंद असली माल और पारदर्शी थोक बिलिंग — दशकों से पूरे क्षेत्र में भरोसेमंद नाम।",
    fileHint: "assets/warehouse/trimurti-bags.jpg",
    photoSrc: "", // photoSrc: "assets/warehouse/trimurti-bags.jpg",
  },
];
