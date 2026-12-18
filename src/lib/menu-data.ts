export type Category =
  | "burgers"
  | "sandwiches"
  | "chicken"
  | "shakes"
  | "combos"
  | "games";

export type MenuItemTag = "Popular" | "Bestseller" | "Chef's Pick" | "Kids";

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  category: Category;
  isVeg: boolean;
  tag?: MenuItemTag;
  placeholder?: boolean;
};

export const CATEGORIES = [
  { id: "burgers", label: "Burgers", icon: "🍔", angle: 0 },
  { id: "sandwiches", label: "Sandwiches", icon: "🥪", angle: 60 },
  { id: "chicken", label: "Fried Chicken", icon: "🍗", angle: 120 },
  { id: "shakes", label: "Shakes & Falooda", icon: "🥤", angle: 180 },
  { id: "combos", label: "Combos", icon: "🍟", angle: 240 },
  { id: "games", label: "Fun Games", icon: "🎮", angle: 300 },
] as const;

export const MENU_ITEMS: MenuItem[] = [
  // Burgers
  {
    id: "chicken-crunchy-burger",
    name: "Chicken Crunchy Burger",
    price: 129,
    category: "burgers",
    isVeg: false,
    tag: "Bestseller",
  },
  {
    id: "chicken-kiddy-burger",
    name: "Chicken Kiddy Burger",
    price: 69,
    category: "burgers",
    isVeg: false,
    tag: "Kids",
  },
  {
    id: "chicken-patty-burger",
    name: "Chicken Patty Burger",
    price: 99,
    category: "burgers",
    isVeg: false,
  },
  {
    id: "chicken-tower-burger",
    name: "Chicken Tower Burger",
    price: 199,
    category: "burgers",
    isVeg: false,
    tag: "Chef's Pick",
  },
  {
    id: "veg-burger",
    name: "Veg Burger",
    price: 79,
    category: "burgers",
    isVeg: true,
  },
  {
    id: "paneer-cheese-burger",
    name: "Paneer Cheese Burger",
    price: 129,
    category: "burgers",
    isVeg: true,
    tag: "Popular",
  },
  {
    id: "no-bun-burger",
    name: "No Bun Burger",
    price: 189,
    category: "burgers",
    isVeg: false,
  },
  {
    id: "kiddy-veg-burger",
    name: "Kiddy Veg Burger",
    price: 29,
    category: "burgers",
    isVeg: true,
    tag: "Kids",
  },

  // Sandwiches
  {
    id: "veg-sandwich",
    name: "Veg Sandwich",
    price: 59,
    category: "sandwiches",
    isVeg: true,
  },
  {
    id: "paneer-sandwich",
    name: "Paneer Sandwich",
    price: 69,
    category: "sandwiches",
    isVeg: true,
  },
  {
    id: "cheese-corn-sandwich",
    name: "Cheese & Corn Sandwich",
    price: 69,
    category: "sandwiches",
    isVeg: true,
  },
  {
    id: "chicken-sandwich",
    name: "Chicken Sandwich",
    price: 79,
    category: "sandwiches",
    isVeg: false,
  },
  {
    id: "schezwan-paneer-sandwich",
    name: "Schezwan Paneer Sandwich",
    price: 79,
    category: "sandwiches",
    isVeg: true,
  },
  {
    id: "chicken-tikka-sandwich",
    name: "Chicken Tikka Sandwich",
    price: 79,
    category: "sandwiches",
    isVeg: false,
  },

  // Fried Chicken (all placeholder: true)
  {
    id: "chicken-lollipop-6-pcs",
    name: "Chicken Lollipop (6 pcs)",
    price: 149,
    category: "chicken",
    isVeg: false,
    tag: "Popular",
    placeholder: true,
  },
  {
    id: "crispy-fried-chicken-2-pc",
    name: "Crispy Fried Chicken 2 pc",
    price: 159,
    category: "chicken",
    isVeg: false,
    placeholder: true,
  },
  {
    id: "crispy-fried-chicken-4-pc",
    name: "Crispy Fried Chicken 4 pc",
    price: 299,
    category: "chicken",
    isVeg: false,
    placeholder: true,
  },
  {
    id: "chicken-popcorn",
    name: "Chicken Popcorn",
    price: 119,
    category: "chicken",
    isVeg: false,
    placeholder: true,
  },
  {
    id: "hot-spicy-wings-6-pcs",
    name: "Hot & Spicy Wings (6 pcs)",
    price: 139,
    category: "chicken",
    isVeg: false,
    placeholder: true,
  },

  // Shakes & Falooda (all veg, all placeholder: true)
  {
    id: "royal-falooda",
    name: "Royal Falooda",
    price: 129,
    category: "shakes",
    isVeg: true,
    tag: "Popular",
    placeholder: true,
  },
  {
    id: "oreo-milkshake",
    name: "Oreo Milkshake",
    price: 99,
    category: "shakes",
    isVeg: true,
    tag: "Popular",
    placeholder: true,
  },
  {
    id: "chocolate-shake",
    name: "Chocolate Shake",
    price: 99,
    category: "shakes",
    isVeg: true,
    placeholder: true,
  },
  {
    id: "mango-shake",
    name: "Mango Shake",
    price: 89,
    category: "shakes",
    isVeg: true,
    placeholder: true,
  },
  {
    id: "cold-coffee",
    name: "Cold Coffee",
    price: 89,
    category: "shakes",
    isVeg: true,
    placeholder: true,
  },

  // Combos (all placeholder: true)
  {
    id: "burger-combo-burger-fries-drink",
    name: "Burger Combo (Burger + Fries + Drink)",
    price: 249,
    category: "combos",
    isVeg: false,
    tag: "Popular",
    placeholder: true,
  },
  {
    id: "veg-burger-combo",
    name: "Veg Burger Combo",
    price: 179,
    category: "combos",
    isVeg: true,
    placeholder: true,
  },
  {
    id: "chicken-bucket-combo-8-pcs-2-drinks",
    name: "Chicken Bucket Combo (8 pcs + 2 drinks)",
    price: 599,
    category: "combos",
    isVeg: false,
    placeholder: true,
  },

  // Fun Games (veg, all placeholder: true)
  {
    id: "fun-games-token-pack-10",
    name: "Fun Games Token Pack (10)",
    price: 100,
    category: "games",
    isVeg: true,
    tag: "Kids",
    placeholder: true,
  },
  {
    id: "kids-combo-free-play",
    name: "Kids Combo + Free Play",
    price: 149,
    category: "games",
    isVeg: true,
    tag: "Kids",
    placeholder: true,
  },
];

export const POPULAR_SHOWCASE = [
  {
    itemId: "chicken-lollipop-6-pcs",
    displayTitle: "Lollipop",
    emoji: "🍗",
    image: "/images/menu/cat-chicken.webp",
  },
  {
    itemId: "royal-falooda",
    displayTitle: "Royal Falooda",
    emoji: "🍧",
    image: "/images/menu/cat-shakes.webp",
  },
  {
    itemId: "oreo-milkshake",
    displayTitle: "Oreo Milkshake",
    emoji: "🥤",
    image: "/images/menu/cat-shakes.webp",
  },
  {
    itemId: "burger-combo-burger-fries-drink",
    displayTitle: "Burger Combo",
    emoji: "🍔",
    image: "/images/menu/cat-combos.webp",
  },
] as const;
