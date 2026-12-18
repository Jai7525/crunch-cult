export type DayHours = {
  day: number; // 0 = Sunday
  open: string; // HH:mm
  close: string; // HH:mm
};

export const BUSINESS = {
  name: "CRUNCH CULT",
  tagline: "Crunch is a cult.",
  sub: "Fried chicken, burgers & shakes. Takeaway only.",
  phone: "+91 99999 99999", // PLACEHOLDER (fake demo number)
  whatsapp: "919999999999", // PLACEHOLDER digits only, used in wa.me
  email: "hello@crunchcult.demo", // PLACEHOLDER
  address: "12, Market Road, Your City - 600000", // PLACEHOLDER
  mapQuery: "12 Market Road Your City", // PLACEHOLDER, used in Google Maps embed
  timezone: "Asia/Kolkata",
  hours: [
    // PLACEHOLDER, 0 = Sunday
    { day: 0, open: "11:00", close: "23:30" },
    { day: 1, open: "11:00", close: "23:00" },
    { day: 2, open: "11:00", close: "23:00" },
    { day: 3, open: "11:00", close: "23:00" },
    { day: 4, open: "11:00", close: "23:00" },
    { day: 5, open: "11:00", close: "23:30" },
    { day: 6, open: "11:00", close: "23:30" },
  ] as DayHours[],
  currency: "INR",
  locale: "en-IN",
  storageKey: "crunch_cult_order_v1",
} as const;

export const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "menu", label: "Menu" },
  { id: "story", label: "Story" },
  { id: "gallery", label: "Gallery" },
  { id: "order", label: "Order" },
] as const;

export const MARQUEE_PHRASES = [
  "BURGER COMBO DEALS",
  "ROYAL FALOODA · ICE COLD",
  "OREO MILKSHAKE",
  "FUN GAMES FOR KIDS",
  "FRIED TO ORDER",
] as const;

export type GalleryCategory = "food" | "shop" | "games";

export type GalleryTile = {
  id: string;
  src: string;
  category: GalleryCategory;
  aspect: "aspect-[3/4]" | "aspect-square" | "aspect-[4/5]";
  emoji: string;
  label: string;
  caption: string;
};

export const GALLERY_TILES: GalleryTile[] = [
  {
    id: "g-01",
    src: "/images/gallery/g-01.webp",
    category: "shop",
    aspect: "aspect-[3/4]",
    emoji: "🏪",
    label: "The Takeaway Counter",
    caption: "Fresh out of the fryer, straight to your takeaway bag.",
  },
  {
    id: "g-02",
    src: "/images/gallery/g-02.webp",
    category: "food",
    aspect: "aspect-square",
    emoji: "🍔",
    label: "Chicken Crunchy Burger",
    caption: "Double-coated golden crunch fillet stacked with melted cheese.",
  },
  {
    id: "g-03",
    src: "/images/gallery/g-03.webp",
    category: "food",
    aspect: "aspect-[4/5]",
    emoji: "🍗",
    label: "Chicken Lollipop",
    caption: "Crisp spiced wings tossed to order for pure street crunch.",
  },
  {
    id: "g-04",
    src: "/images/gallery/g-04.webp",
    category: "food",
    aspect: "aspect-square",
    emoji: "🍧",
    label: "Royal Falooda",
    caption: "Chilled rose milk, vermicelli, basil seeds, and ice cream.",
  },
  {
    id: "g-05",
    src: "/images/gallery/g-05.webp",
    category: "games",
    aspect: "aspect-[3/4]",
    emoji: "🎮",
    label: "Kids Fun Games Corner",
    caption: "Arcade tokens and kid-friendly fun while your order fries hot.",
  },
  {
    id: "g-06",
    src: "/images/gallery/g-06.webp",
    category: "food",
    aspect: "aspect-[4/5]",
    emoji: "🥤",
    label: "Oreo Milkshake",
    caption: "Thick cookies-and-cream shake spun ice cold.",
  },
  {
    id: "g-07",
    src: "/images/gallery/g-07.webp",
    category: "shop",
    aspect: "aspect-square",
    emoji: "🔥",
    label: "Open Kitchen Line",
    caption: "Hygienic prep and hot oil batches fired on every ticket.",
  },
  {
    id: "g-08",
    src: "/images/gallery/g-08.webp",
    category: "food",
    aspect: "aspect-[3/4]",
    emoji: "🍟",
    label: "Burger Combo Box",
    caption: "Crispy burger, seasoned fries, and a cold drink packed to go.",
  },
];

export const STORY_STEPS = [
  {
    step: "01",
    title: "Marinate",
    description: "Overnight spice marinade for juicy bites.",
    icon: "Flame" as const,
  },
  {
    step: "02",
    title: "Double-coat",
    description: "Two layers of seasoned crumb for the crunch.",
    icon: "Layers" as const,
  },
  {
    step: "03",
    title: "Fry to order",
    description: "Hot oil, hot box, straight to you.",
    icon: "Timer" as const,
  },
] as const;

export const STORY_PROMISES = [
  "Fresh oil",
  "Hygienic kitchen",
  "Kid-friendly corner",
] as const;
