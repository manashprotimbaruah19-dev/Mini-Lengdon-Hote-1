/**
 * Verified business information, menu items, and gallery assets
 * preserved directly from Mini Lengdon Hotel & Fast Food.
 */

window.LengdonData = (function () {
  const BUSINESS = {
  name: "MINI LENGDON HOTEL & FAST FOOD",
  shortName: "Mini Lengdon",
  subtitle: "Hotel & Fast Food",
  regionLabel: "Rawomari Gaon · Assam",
  address: "Sessa T.E, 14/153, Barbaruah Rd, Orr Grant, Rawomari Gaon, Assam 786007",
  hoursText: "Open daily: 9:00 AM – 11:00 PM",
  openHour: 9,
  closeHour: 23,
  phone: "+910000000000",
  phoneDisplay: "+91 00000 00000",
  whatsapp: "910000000000",
  defaultWhatsappMessage: "Hi Mini Lengdon! I'd like to place an order:\n- ",
  heroImage: "./assets/hero-food.jpg",
};

const encodedAddress = encodeURIComponent(BUSINESS.address);

const LINKS = {
  call: `tel:${BUSINESS.phone}`,
  whatsappDefault: `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(BUSINESS.defaultWhatsappMessage)}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
  mapEmbed: `https://www.google.com/maps?q=${encodedAddress}&output=embed`,
};

/**
 * Build a prefilled WhatsApp URL from selected order items.
 * Falls back to the default message if no items are selected.
 */
function buildWhatsAppOrderUrl(cartItems, orderType = "Dine-in") {
  if (!cartItems.length) {
    return LINKS.whatsappDefault;
  }
  const lines = cartItems.map(
    (entry) => `- ${entry.qty}x ${entry.item.name} (₹${entry.item.price * entry.qty})`
  );
  const total = cartItems.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);
  const msg = [
    "Hi Mini Lengdon! I'd like to place an order:",
    ...lines,
    "",
    `Order Type: ${orderType}`,
    `Estimated Total: ₹${total}`,
  ].join("\n");
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(msg)}`;
}

const MENU_CATEGORIES = [
  {
    id: "fast-food",
    title: "Fast Food & Snacks",
    items: [
      {
        id: "veg-momos",
        name: "Veg Momos (8 pcs)",
        description: "Steamed dumplings with spicy red chutney.",
        price: 60,
        diet: "veg",
        tag: "Steamed fresh",
        image: "./assets/gallery-momos.jpg",
      },
      {
        id: "chicken-momos",
        name: "Chicken Momos (8 pcs)",
        description: "Juicy chicken filling, steamed or fried.",
        price: 80,
        diet: "nonveg",
        tag: "Steamed / Fried",
        image: "./assets/menu/chicken-momos.jpg",
      },
      {
        id: "chicken-roll",
        name: "Chicken Roll",
        description: "Paratha wrap with spiced chicken and onions.",
        price: 90,
        diet: "nonveg",
        tag: "Hot off tawa",
        image: "./assets/menu/chicken-roll.jpg",
      },
      {
        id: "chowmein",
        name: "Chowmein",
        description: "Wok-tossed noodles, veg or egg.",
        price: 70,
        diet: "choice",
        tag: "Veg or Egg",
        image: "./assets/menu/chowmein.jpg",
      },
      {
        id: "samosa",
        name: "Samosa (2 pcs)",
        description: "Crispy pastry with potato filling.",
        price: 30,
        diet: "veg",
        tag: "Tea-time snack",
        image: "./assets/menu/samosa.jpg",
      },
      {
        id: "french-fries",
        name: "French Fries",
        description: "Golden, salted and crispy.",
        price: 70,
        diet: "veg",
        tag: "Crispy snack",
        image: "./assets/menu/french-fries.jpg",
      },
    ],
  },
  {
    id: "meals-combos",
    title: "Meals & Combos",
    items: [
      {
        id: "veg-thali",
        name: "Veg Thali",
        description: "Rice, dal, sabzi, bhaji, salad and pickle.",
        price: 120,
        diet: "veg",
        tag: "Full meal",
        image: "./assets/menu/veg-thali.jpg",
      },
      {
        id: "fish-thali",
        name: "Fish Thali",
        description: "Assamese-style fish curry with rice and sides.",
        price: 180,
        diet: "nonveg",
        tag: "Assamese style",
        image: "./assets/gallery-thali.jpg",
      },
      {
        id: "chicken-thali",
        name: "Chicken Thali",
        description: "Home-style chicken curry, rice, dal and salad.",
        price: 200,
        diet: "nonveg",
        tag: "Home-style curry",
        image: "./assets/menu/chicken-thali.jpg",
      },
      {
        id: "roll-fries-chai",
        name: "Roll + Fries + Chai",
        description: "Our quick-bite combo for one.",
        price: 150,
        diet: "nonveg",
        tag: "Combo for one",
        image: "./assets/gallery-snacks.jpg",
      },
    ],
  },
  {
    id: "beverages",
    title: "Beverages",
    items: [
      {
        id: "assam-masala-chai",
        name: "Assam Masala Chai",
        description: "Strong local tea brewed with spices.",
        price: 20,
        diet: "veg",
        tag: "Local Assam tea",
        image: "./assets/menu/assam-masala-chai.jpg",
      },
      {
        id: "lemon-tea",
        name: "Lemon Tea",
        description: "Light, refreshing and tangy.",
        price: 20,
        diet: "veg",
        tag: "Served hot",
        image: "./assets/menu/lemon-tea.jpg",
      },
      {
        id: "cold-drink",
        name: "Cold Drink",
        description: "Chilled soft drinks (250 ml).",
        price: 30,
        diet: "veg",
        tag: "250 ml chilled",
        image: "./assets/menu/cold-drink.jpg",
      },
      {
        id: "sweet-lassi",
        name: "Sweet Lassi",
        description: "Thick, creamy yogurt drink.",
        price: 50,
        diet: "veg",
        tag: "Chilled yogurt",
        image: "./assets/menu/sweet-lassi.jpg",
      },
    ],
  },
];

const GALLERY_ITEMS = [
  {
    id: "dining",
    src: "./assets/gallery-dining.jpg",
    title: "Our cosy dining space",
    subtitle: "Warm seating along Barbaruah Rd",
    featured: true,
  },
  {
    id: "momos",
    src: "./assets/gallery-momos.jpg",
    title: "Fresh steamed momos",
    subtitle: "Served hot with spicy red chutney",
  },
  {
    id: "thali",
    src: "./assets/gallery-thali.jpg",
    title: "Assamese fish thali",
    subtitle: "Rice, dal, greens & traditional curry",
  },
  {
    id: "snacks",
    src: "./assets/gallery-snacks.jpg",
    title: "Chai, rolls & fries",
    subtitle: "Our signature quick-bite combo",
    wide: true,
  },
];

  return {
    BUSINESS,
    LINKS,
    MENU_CATEGORIES,
    GALLERY_ITEMS,
    buildWhatsAppOrderUrl,
  };
})();
