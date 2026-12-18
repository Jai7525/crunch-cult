# CRUNCH CULT — Single-Page Fried Chicken Takeaway Website (Demo) — Master Build Prompt

Build **CRUNCH CULT**, a bold, loud, street-style single-page website for a fried chicken, burger, sandwich and shake **takeaway** shop, using **Next.js 15 (App Router)**, **React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**, **GSAP (`ScrollTrigger`)**, **Framer Motion**, **Lenis**, and **Lucide React**. This is a **demo**: all data is typed local data, there is **no CMS, no backend, no payments, no table reservations**. Orders happen only through a prefilled **WhatsApp message** and a **Call** button.

The site has **exactly two signature motions** (the whole "wow"), everything else stays simple and fast:
1. **Hero: Explode / Assemble Layers** — a burger made of 6 stacked transparent layers separates on scroll, then labels appear.
2. **Menu: Radial Dial** — a rotating category dial that swaps the centre plate and the item list.

Do not add any other signature effect (no 3D ring, no intro curtain, no cursor trail, no Three.js). Follow every number below precisely. Do not ask clarifying questions; use the placeholders defined here and build.

---

## 0. Business Config (single source of truth: `src/lib/site-data.ts`)

```ts
export const BUSINESS = {
  name: "CRUNCH CULT",
  tagline: "Crunch is a cult.",
  sub: "Fried chicken, burgers & shakes. Takeaway only.",
  phone: "+91 99999 99999",            // PLACEHOLDER (fake demo number)
  whatsapp: "919999999999",            // PLACEHOLDER digits only, used in wa.me
  email: "hello@crunchcult.demo",      // PLACEHOLDER
  address: "12, Market Road, Your City - 600000", // PLACEHOLDER
  mapQuery: "12 Market Road Your City",           // PLACEHOLDER, used in Google Maps embed
  timezone: "Asia/Kolkata",
  hours: [ // PLACEHOLDER, 0 = Sunday
    { day: 0, open: "11:00", close: "23:30" },
    { day: 1, open: "11:00", close: "23:00" },
    { day: 2, open: "11:00", close: "23:00" },
    { day: 3, open: "11:00", close: "23:00" },
    { day: 4, open: "11:00", close: "23:00" },
    { day: 5, open: "11:00", close: "23:30" },
    { day: 6, open: "11:00", close: "23:30" },
  ],
  currency: "INR", locale: "en-IN",
  storageKey: "crunch_cult_order_v1",
};
```
- `formatINR(n)` → `` `₹${Math.round(n).toLocaleString("en-IN")}` `` in `src/lib/format.ts`.
- Any item with `placeholder: true` renders its price normally but must be listed in a `PLACEHOLDERS.md` file at the project root so the owner can replace prices later.
- Footer small print: `"Demo website. Phone number and prices are placeholders."`

---

## 1. Tech, Config & Structure

- `package.json`: `next ^15.1.0`, `react`/`react-dom ^19.0.0`, `typescript ^5.7.2`, `tailwindcss ^4.0.0`, `@tailwindcss/postcss ^4.0.0`, `framer-motion ^12.0.0`, `gsap ^3.12.5`, `lenis ^1.3.31`, `lucide-react ^0.469.0`.
- Scripts: `dev` (`next dev --turbopack`), `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`). `tsconfig`: `"strict": true`, `"paths": { "@/*": ["./src/*"] }`.
- Folder structure:
```
src/app/            globals.css, layout.tsx, page.tsx, not-found.tsx, icon.svg
src/components/layout/    Header.tsx, MobileMenu.tsx, FooterSection.tsx, WhatsAppFab.tsx, OrderBar.tsx
src/components/sections/  HomeClient.tsx, HeroExplode.tsx, IntroStrip.tsx, PopularStrip.tsx, OfferMarquee.tsx,
                          MenuDial.tsx, StorySection.tsx, GallerySection.tsx, OrderContactSection.tsx
src/components/ui/        BrandLogo.tsx, FoodImage.tsx, VegDot.tsx, SectionHeading.tsx
src/context/        OrderContext.tsx, SmoothScrollContext.tsx
src/lib/            site-data.ts, menu-data.ts, format.ts, gsap.ts, whatsapp.ts, hours.ts
public/images/burger/   layer-01-top-bun.webp … layer-06-bottom-bun.webp
public/images/menu/     cat-burgers.webp, cat-sandwiches.webp, cat-chicken.webp, cat-shakes.webp, cat-combos.webp, cat-games.webp
public/images/gallery/  g-01.webp … g-08.webp
```
- Every image is optional: `FoodImage` uses `onError` to render a **fallback illustration** (see 5.4) so the site looks finished with **zero image files**.

---

## 2. Design System

### 2.1 Tokens (`globals.css`)
```css
@import "tailwindcss";
@theme {
  --color-char: #141210;      /* ink / dark surfaces */
  --color-ash: #1F1B18;       /* dark card surface */
  --color-crunch: #FF6A1A;    /* primary orange */
  --color-gold: #FFC22E;      /* highlight */
  --color-cream: #FFF4E3;     /* light surface */
  --color-chilli: #D62828;    /* non-veg dot, errors */
  --color-leaf: #1E9E4A;      /* veg dot */
  --font-display: var(--font-anton), Impact, sans-serif;
  --font-sans: var(--font-dm-sans), system-ui, sans-serif;
}
:root {
  --ease-pop: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}
html { background:#141210; color:#FFF4E3; font-family:var(--font-sans); -webkit-font-smoothing:antialiased; }
@keyframes marquee { from{transform:translate3d(0,0,0)} to{transform:translate3d(-33.3333%,0,0)} }
.marquee-track { animation: marquee 22s linear infinite; will-change: transform; }
.group:hover .marquee-track, .group:focus-within .marquee-track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}
```
### 2.2 Fonts (`layout.tsx`, `next/font/google`)
- `Anton` (`weight: "400"`, `variable: "--font-anton"`, `display: "swap"`) for all display text, uppercase, `tracking-tight`.
- `DM_Sans` (`weights 400, 500, 700`, `variable: "--font-dm-sans"`, `display: "swap"`) for body/UI.
- Metadata: title `"CRUNCH CULT — Fried Chicken, Burgers & Shakes Takeaway"`, description `"Crunchy fried chicken, burgers, sandwiches and shakes. Order on WhatsApp for quick takeaway."`

### 2.3 Style rules (sticker / street look)
- Container: `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`. Section padding `py-16 lg:py-24`.
- Cards: `rounded-2xl border-2 border-char bg-cream text-char shadow-[6px_6px_0_#141210]`; on dark sections use `border-cream/20 bg-ash` with `shadow-[6px_6px_0_#FF6A1A]`. Hover: `-translate-y-1 shadow-[8px_8px_0_…]` (`150ms`).
- Buttons: `rounded-full`, Anton, `uppercase tracking-wide`, min height `44px`. Primary `bg-crunch text-char hover:bg-gold`. Secondary `border-2 border-cream text-cream hover:bg-cream hover:text-char`. Mobile CTA pair must stay on one row at `360px` (`px-4 py-3 text-sm`, `whitespace-nowrap`).
- Section rhythm (top to bottom): Hero **char** → Marquee **crunch** → Popular **cream** → Menu **char** → Story **cream** → Gallery **ash** → Order & Contact **cream** → Footer **char**.
- Headings: `<SectionHeading eyebrow title />` with a mask reveal (`clip-path: inset(0 0 100% 0)` → `inset(0)`, `0.7s`, `--ease-out`) when entering viewport (`whileInView`, once).
- Brand mark `BrandLogo` is **text only**: Anton "CRUNCH" in cream + "CULT" in a `bg-crunch text-char` rounded-md block, with a small gold lightning/flame `lucide-react` `Flame` icon. `icon.svg`: 36×36 orange rounded square with a char "C".

---

## 3. Global Providers & Chrome (`layout.tsx`)

`body`: `bg-char text-cream font-sans antialiased selection:bg-crunch selection:text-char`.
Nest: `<OrderProvider>` → `<SmoothScrollProvider>` → `<Header />`, `<MobileMenu />`, `{children}`, `<FooterSection />`, `<WhatsAppFab />`, `<OrderBar />`.

### 3.1 `OrderContext`
- State: `items: { id, name, price, qty, isVeg }[]`, `isMobileMenuOpen`, `activeCategory` (default `"burgers"`), plus `setActiveCategory(id)`.
- Persist items in `localStorage` key `crunch_cult_order_v1`, guarded until `hydrated === true`.
- `addItem(item)` increments qty if id exists; `updateQty` removes when `<= 0`; `clear()`; derived `totalQty`, `subtotal`.

### 3.2 `SmoothScrollContext`
- `SECTION_IDS = ["home","menu","story","gallery","order"]`.
- On mount: `history.scrollRestoration = "manual"`, clear hash, `scrollTo(0,0)`, handle `pageshow`.
- Lenis (`duration: 1.1`, `easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `touchMultiplier: 1.5`) driven by `gsap.ticker.add(t => lenis.raf(t*1000))`, `gsap.ticker.lagSmoothing(0)`, and `lenis.on("scroll", ScrollTrigger.update)`. Skip Lenis if reduced motion.
- Call `ScrollTrigger.config({ ignoreMobileResize: true })`.
- Stop Lenis while the mobile menu is open; start when closed.
- `IntersectionObserver` (`rootMargin: "-35% 0px -55% 0px"`) sets `activeSection`.
- `scrollToSection(id)` calls `lenis.start()` **first**, target `rect.top + scrollY - 64` (`home` → `0`), duration `clamp(0.8, 1.35, dist/1500)`.

### 3.3 Header (`h-16`, sticky, `z-40`, `bg-char/90 backdrop-blur`, `border-b border-cream/10`)
- Left: `BrandLogo` (scrolls to `home`). Center (desktop `lg:flex gap-7`): `Home`, `Menu`, `Story`, `Gallery`, `Order` (`text-[12px] uppercase tracking-[0.18em]`; active = `text-crunch underline underline-offset-8`).
- Right: **Open/Closed badge** (`hours.ts` computes from `BUSINESS.hours` in `Asia/Kolkata` using `Intl.DateTimeFormat`; green dot "Open now · closes 11 PM" or red dot "Closed · opens 11 AM"), `Call` icon button (`tel:`), and an **Order** primary button (scrolls to `order`) with a qty badge.
- Mobile: hamburger (`h-10 w-10`) → `MobileMenu` right slide-over (`z-[210]`, backdrop `z-[200]`, `data-lenis-prevent`, `Escape` closes, focus first control, Framer `x: 100% → 0`, `0.32s`).

### 3.4 `WhatsAppFab`
Fixed bottom-right `h-14 w-14` green circle (`#25D366`) with `MessageCircle` icon linking to `wa.me/${whatsapp}?text=Hi CRUNCH CULT, I want to place an order.` Hidden while mobile menu is open. On mobile, when `OrderBar` is visible, shift the FAB up by `72px`.

### 3.5 `OrderBar` (mobile only, `lg:hidden`)
Fixed bottom bar when `totalQty > 0`: `"View order · {n} items · ₹{subtotal}"`, tapping scrolls to `order`. `pb-[env(safe-area-inset-bottom)]`.

---

## 4. Page Order (`page.tsx` → `HomeClient.tsx`)

Server `page.tsx` mounts `<HomeClient />`. `HomeClient` calls `ScrollTrigger.refresh()` once inside `requestAnimationFrame` on mount and renders in this exact order:

`HeroExplode (#home)` → `IntroStrip` → `OfferMarquee` → `PopularStrip` → `MenuDial (#menu)` → `StorySection (#story)` → `GallerySection (#gallery)` → `OrderContactSection (#order)`

> Note: `HeroExplode`, `IntroStrip` and `PopularStrip` together form the "Home" nav target (`#home` is on the hero).

---

## 5. SIGNATURE 1 — Hero "Explode / Assemble Layers" (`HeroExplode.tsx`, `#home`)

### 5.1 Layout
- `<section id="home">` wrapper, background `bg-char` with radial glow `bg-[radial-gradient(ellipse_at_50%_55%,rgba(255,106,26,0.35)_0%,rgba(20,18,16,0)_60%)]`.
- Inner pinned stage: `h-[100svh]`, `relative overflow-hidden`, flex-centred.
- **Giant background word** `CRUNCH CULT` behind the burger: Anton, `text-[22vw] lg:text-[17vw] leading-[0.85] text-transparent`, `-webkit-text-stroke: 2px rgba(255,244,227,0.14)`, centred, two lines on mobile (`CRUNCH` / `CULT`), one line on `lg`. `z-0`, `pointer-events-none`.
- **Burger stack container** `z-10`: square, `width: min(86vw, 62svh, 640px)`, `aspect-square`, centred, `relative`. Contains the 6 layers as absolutely-positioned `<FoodImage>` (`inset-0 h-full w-full object-contain`), plus a floor shadow ellipse beneath (`bottom-[2%] h-[6%] w-[60%] rounded-full bg-black/50 blur-xl`).
- **Top copy** (`absolute top-[11%]`, centred, `z-20`): eyebrow `"Takeaway · Fried Chicken · Burgers · Shakes"` (`text-xs uppercase tracking-[0.26em] text-gold`).
- **Bottom CTA row** (`absolute bottom-[6%]`, `z-20`, `flex gap-2.5 sm:gap-4`): primary `"Order on WhatsApp"` (opens wa.me), secondary `"See Menu"` (scrolls to `menu`). Plus a tiny scroll hint `"Scroll to crunch ↓"` above it that fades out after `progress > 0.08`.

### 5.2 Layers (same canvas `1200×1200`, transparent WebP, top to bottom)

| # | File | Label (appears on explode) | Assembled z | Exploded `y` (% of container height) | Exploded `rotate` | Label side |
|---|---|---|---|---|---|---|
| 1 | `layer-01-top-bun.webp` | `"Toasted sesame bun"` | 60 | `-24%` | `-3°` | right |
| 2 | `layer-02-sauce.webp` | `"Secret Cult sauce"` | 50 | `-14%` | `2°` | left |
| 3 | `layer-03-lettuce-tomato.webp` | `"Fresh lettuce & tomato"` | 40 | `-5%` | `-2°` | right |
| 4 | `layer-04-cheese.webp` | `"Melted cheese"` | 30 | `+4%` | `3°` | left |
| 5 | `layer-05-chicken-patty.webp` | `"Golden crunch patty"` | 20 | `+13%` | `-2°` | right |
| 6 | `layer-06-bottom-bun.webp` | `"Soft butter-toasted base"` | 10 | `+24%` | `2°` | left |

Each layer image already contains its own correct position inside the 1200×1200 canvas, so **assembled state = all `y: 0`**.

### 5.3 GSAP timeline (desktop and mobile)
- `gsap.registerPlugin(ScrollTrigger)` inside `registerGsapPlugins()` (guarded boolean) in `src/lib/gsap.ts`; export `isReducedMotionPreferred()`.
- Use `gsap.matchMedia()`:
  - `(min-width: 750px)` → `end: "+=240%"`; `(max-width: 749px)` → `end: "+=190%"`.
- `ScrollTrigger.create` on the stage: `trigger: stage`, `start: "top top"`, `pin: true`, `pinSpacing: true`, `anticipatePin: 1`, `scrub: 0.6`, driving one timeline `tl` of duration `1` (positions are fractions):
  1. `0.00 – 0.12` **hold assembled**: burger idle. Scroll hint fades out at `0.02 – 0.08`.
  2. `0.12 – 0.58` **explode**: each layer animates to its exploded `yPercent`/`y` (use `y: containerHeight * pct`), `rotate` to its angle, and the whole stack `scale 1 → 1.06`. Stagger `0.03` between layers, ease `power2.out`. Background word moves `yPercent: -6`, opacity `1 → 0.55`.
  3. `0.50 – 0.88` **labels in**: each label (`opacity 0 → 1`, `x: ±24 → 0`, ease `power3.out`) with its leader line (`scaleX 0 → 1`, `transform-origin` toward the layer) staggered `0.06` top to bottom.
  4. `0.88 – 1.00` **hold**: CTA row pulses once (`scale 1 → 1.05 → 1`).
- **Labels**: pill `rounded-full bg-cream text-char px-3 py-1.5 text-[11px] sm:text-sm font-bold` with a `h-px w-10 sm:w-16 bg-gold` leader. Vertical position = that layer's exploded centre. Desktop: left labels placed at `right: calc(50% + 0.5 * containerWidth * 0.55)`, right labels at `left: ...` mirrored. **Mobile (`<= 749px`)**: labels shrink to `text-[10px] px-2 py-1`, leader `w-6`, and sit at the container edges (`left-0` / `right-0`) overlapping the burger by at most `12%`.
- After the pin ends the section scrolls away normally. Reverse scroll re-assembles the burger (scrub handles it).
- Entrance on load (before scrolling): stack `scale 0.9, opacity 0 → 1` (`0.9s`, `power3.out`), top copy and CTAs fade up (`0.7s`, stagger `0.08s`, delay `0.15s`).
- Cleanup: wrap in `gsap.context(() => {...}, rootRef)` and `ctx.revert()` on unmount; `ScrollTrigger.refresh()` after the layer images load (`Promise.all` of `img.decode()` with a `1500ms` timeout so a missing image never blocks).

### 5.4 Fallback burger (no images present)
If any layer image fails (`onError`), render an **inline SVG layer** (`viewBox="0 0 1200 1200"`, `fill` only, no external assets) in the same slot so the demo still explodes beautifully:
- top bun: dome path, fill `#E8A04A`, highlight ellipse `#F7C97A`, 14 small cream sesame ellipses; spans `y 300–520`.
- sauce: wavy band `#D62828`, `y 520–560`.
- lettuce & tomato: zig-zag green `#4CAF50` band with two tomato circles `#E53935`, `y 540–620`.
- cheese: slightly skewed square `#FFC22E` with two drooping corners, `y 600–660`.
- chicken patty: rounded rectangle `#C8801E` with dotted crumb texture `#8A5413`, `y 650–780`.
- bottom bun: flat rounded rectangle `#E8A04A`, `y 780–880`.
Everything centred at `x = 600`, widths `560–680`.

### 5.5 Reduced motion & fallbacks
- `prefers-reduced-motion: reduce`: **no pin, no scrub**. Render the burger already exploded (final transforms), labels visible, section height `auto` (`min-h-[100svh]`), CTAs visible.
- Layers are `will-change: transform`; animate only `transform` and `opacity`.

---

## 6. Home Support Sections

### 6.1 `IntroStrip` (cream, `border-y-2 border-char`)
- Left: H2 `"Hot. Crispy. Cult."` (`font-display text-4xl sm:text-5xl uppercase text-char`) + 2 lines: `"Every piece is marinated, double-coated and fried to order. Grab it hot and go."`
- Right: 3 stat cards (sticker style): `"₹29"` / `"Starts at"`, `"6"` / `"Categories"`, `"{count}+"` / `"Items on the menu"` where `count` is computed from `MENU_ITEMS.length`. Numbers count up once on view (`0.9s`). **Do not invent ratings or review counts.**

### 6.2 `OfferMarquee` (`bg-crunch text-char`, `border-y-2 border-char`, `py-3`)
- Single row, `.marquee-track` with 3 copies, Anton `text-lg uppercase`, separated by a `Flame` icon. Phrases: `"BURGER COMBO DEALS"`, `"ROYAL FALOODA · ICE COLD"`, `"OREO MILKSHAKE"`, `"FUN GAMES FOR KIDS"`, `"FRIED TO ORDER"`. Pauses on hover/focus; the strip is a button scrolling to `menu`. Reduced motion: hide track, show one centred static line.

### 6.3 `PopularStrip` (cream)
- `SectionHeading` eyebrow `"Most loved"`, title `"Popular Right Now"`.
- 4 cards in `grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6`: **Lollipop**, **Royal Falooda**, **Oreo Milkshake**, **Burger Combo**. Each: image (`aspect-square`, fallback gradient + emoji `🍗 🍧 🥤 🍔`), name, price, `VegDot`, and a round `+` quick-add button (`h-10 w-10`).
- Clicking a card (not the `+`) calls `setActiveCategory(item.category)` then `scrollToSection("menu")`. Hover: image `scale-105` (`0.5s`), card lift.
- GSAP/Framer stagger reveal: `opacity 0, y 24 → 0`, `0.6s`, stagger `0.08s`.

---

## 7. SIGNATURE 2 — Menu "Radial Dial" (`MenuDial.tsx`, `#menu`)

### 7.1 Data (`src/lib/menu-data.ts`)

```ts
export type Category = "burgers"|"sandwiches"|"chicken"|"shakes"|"combos"|"games";
export type MenuItem = { id:string; name:string; price:number; category:Category; isVeg:boolean; tag?:"Popular"|"Bestseller"|"Chef's Pick"|"Kids"; placeholder?:boolean };
export const CATEGORIES = [
  { id:"burgers",    label:"Burgers",          icon:"🍔", angle:0   },
  { id:"sandwiches", label:"Sandwiches",       icon:"🥪", angle:60  },
  { id:"chicken",    label:"Fried Chicken",    icon:"🍗", angle:120 },
  { id:"shakes",     label:"Shakes & Falooda", icon:"🥤", angle:180 },
  { id:"combos",     label:"Combos",           icon:"🍟", angle:240 },
  { id:"games",      label:"Fun Games",        icon:"🎮", angle:300 },
] as const;
```
`MENU_ITEMS` (real prices from the shop listing; `placeholder: true` marks guessed prices):

- **burgers**: `Chicken Crunchy Burger ₹129 (non-veg, Bestseller)`, `Chicken Kiddy Burger ₹69 (non-veg, Kids)`, `Chicken Patty Burger ₹99 (non-veg)`, `Chicken Tower Burger ₹199 (non-veg, Chef's Pick)`, `Veg Burger ₹79 (veg)`, `Paneer Cheese Burger ₹129 (veg, Popular)`, `No Bun Burger ₹189 (non-veg)`, `Kiddy Veg Burger ₹29 (veg, Kids)`.
- **sandwiches**: `Veg Sandwich ₹59 (veg)`, `Paneer Sandwich ₹69 (veg)`, `Cheese & Corn Sandwich ₹69 (veg)`, `Chicken Sandwich ₹79 (non-veg)`, `Schezwan Paneer Sandwich ₹79 (veg)`, `Chicken Tikka Sandwich ₹79 (non-veg)`.
- **chicken** (all `placeholder: true`): `Chicken Lollipop (6 pcs) ₹149 Popular`, `Crispy Fried Chicken 2 pc ₹159`, `Crispy Fried Chicken 4 pc ₹299`, `Chicken Popcorn ₹119`, `Hot & Spicy Wings (6 pcs) ₹139`.
- **shakes** (all veg, `placeholder: true`): `Royal Falooda ₹129 Popular`, `Oreo Milkshake ₹99 Popular`, `Chocolate Shake ₹99`, `Mango Shake ₹89`, `Cold Coffee ₹89`.
- **combos** (`placeholder: true`): `Burger Combo (Burger + Fries + Drink) ₹249 Popular`, `Veg Burger Combo ₹179 (veg)`, `Chicken Bucket Combo (8 pcs + 2 drinks) ₹599`.
- **games** (veg, `placeholder: true`): `Fun Games Token Pack (10) ₹100 Kids`, `Kids Combo + Free Play ₹149 Kids`.

Item ids are kebab-case slugs of the name.

### 7.2 Section frame
`bg-char`, `py-16 lg:py-24`, subtle orange radial glow behind the dial. `SectionHeading` eyebrow `"The Menu"`, title `"Spin. Pick. Crunch."`.
Controls row: **Veg / Non-veg / All** segmented toggle (`VegDot` green / red / none; active `bg-crunch text-char`).

### 7.3 Desktop layout (`>= 750px`): `grid grid-cols-12 gap-8 items-center`
- **Left `col-span-6`: the Dial.** Square `width: min(560px, 44vw)`, `relative`, `touch-action: pan-y`.
  - **Centre plate** (`absolute inset-[22%] rounded-full`): `border-4 border-gold bg-ash shadow-[0_0_80px_rgba(255,106,26,0.35)]`, contains the active category photo `FoodImage` (`/images/menu/cat-{id}.webp`, fallback: orange→gold radial gradient + the category emoji at `text-7xl`). Swap with Framer `AnimatePresence mode="wait"`: exit `scale 0.85, rotate -12°, opacity 0` (`0.18s`), enter from `scale 0.85, rotate 12°` to `1, 0°` (`0.4s`, `--ease-pop`). Beneath/over it, a rotating dashed ring (`border-2 border-dashed border-cream/25`, `animate-[spin_40s_linear_infinite]`, off in reduced motion).
  - **Dial ring** (`absolute inset-0`): wrapper `div` rotated by `-activeAngle` (Framer `useMotionValue` + spring, `stiffness: 130`, `damping: 23`, `mass: 1`). 6 chips placed on the circle at radius `46%` of the dial at `angle` degrees (`transform: rotate(angle) translateY(-radius)`), each **counter-rotated** by `+(activeAngle + angle)` so text stays upright. Chip: `h-16 w-16 lg:h-[72px] lg:w-[72px] rounded-full border-2 text-2xl` with emoji and tiny label below (`text-[10px] uppercase`). Active chip: `bg-crunch text-char border-cream scale-110`, others `bg-ash border-cream/25`.
  - A fixed **pointer notch** at the top (12 o'clock): small gold triangle marking the active chip.
  - **Interaction**: click a chip → rotate to it by the **shortest path** (normalize the delta into `(-180, 180]`). **Drag**: `onPointerDown` on the ring captures the pointer; compute pointer angle around the dial centre via `Math.atan2`; rotation follows the angular delta live; on release, snap to the nearest multiple of `60°` using the spring and set `activeCategory`. `ArrowLeft/ArrowRight` rotate by one step (`role="radiogroup"` on the ring, each chip `role="radio" aria-checked`). Announce the change via an `aria-live="polite"` visually-hidden status (`"Burgers, 8 items"`). Mouse cursor over the dial: `grab`, while dragging: `grabbing`.
- **Right `col-span-6`: Item list** (`max-h-[560px] overflow-y-auto pr-2`, `data-lenis-prevent`):
  - Header: category label in Anton `text-4xl` + item count + a hairline.
  - Rows (stagger-in on every category change: `opacity 0, x 20 → 0`, `0.35s`, stagger `0.04s`, `--ease-out`): `VegDot` · name (`font-bold`) · optional tag pill (`bg-gold text-char text-[10px]`) · dotted leader · price (`formatINR`) · round `+` add button (`h-10 w-10 bg-crunch text-char`; on click it pops `scale 1 → 1.25 → 1` and increments the order). If an item is already in the order show its qty beside the button (`−  2  +`).
  - Empty filter state: `"No {veg|non-veg} items here. Try another category."`

### 7.4 Mobile layout (`<= 749px`)
- **Semi-circle dial** at the top: container `width: 100%`, `height: 58vw`, `overflow: hidden`, `relative`. The dial circle is `width: 116vw`, positioned `left: -8vw`, `top: 4vw` so only the upper arc is visible; the centre plate is `inset-[24%]`... and sits mostly visible in the arc's middle (`z-10`, `w-[44vw] h-[44vw]`, centred horizontally, `top: 8vw`).
- Same rotation spring and same shortest-path logic. **Swipe horizontally** on the dial area to rotate (`dx` → `0.4°/px`), release snaps to `60°` steps. Chips on the arc are `h-12 w-12` with emoji only; the active category label is printed under the plate in Anton `text-2xl`.
- Under the dial: a horizontal **snap chip row** of the 6 category names (`snap-x`, `h-10`, active `bg-crunch text-char`) as a second, always-reliable way to switch.
- The item list renders below in normal page flow (no inner scroll box), rows `py-3`, price right-aligned, add button `h-11 w-11`.
- All rotation uses `transform` only; no layout thrash.

### 7.5 Cross-links
- `activeCategory` is shared via `OrderContext`; Popular cards and Marquee set it, and the dial **animates** to it when the menu scrolls into view (do not jump without animation).
- Reduced motion: disable the spring (snap instantly), no spinning ring, no list stagger.

---

## 8. Story (`StorySection.tsx`, `#story`, cream)

- `SectionHeading` eyebrow `"Our Story"`, title `"Why Cult?"`.
- 2 short paragraphs (write original warm copy: a small takeaway shop, obsessed with the crunch, fried fresh to order, kids and families welcome with fun games).
- **"The Crunch Method" 3-step row** (sticker cards, numbered `01 02 03`): `Marinate` (`"Overnight spice marinade for juicy bites."`), `Double-coat` (`"Two layers of seasoned crumb for the crunch."`), `Fry to order` (`"Hot oil, hot box, straight to you."`). Lucide icons: `Flame`, `Layers`, `Timer`.
- Promise strip: `"Fresh oil · Hygienic kitchen · Kid-friendly corner"` with 3 `Check` ticks.
- Founder/shop photo slot: `FoodImage` `/images/gallery/g-01.webp` with a rotated `-2°` polaroid frame; fallback gradient with `"Photo coming soon"`.

---

## 9. Gallery (`GallerySection.tsx`, `#gallery`, `bg-ash`)

- `SectionHeading` eyebrow `"Gallery"`, title `"Crunch in Pictures"`.
- Filter tabs `All / Food / Shop / Fun Games` with a Framer shared underline (`layoutId="gallery-underline"`, `0.3s`).
- 8 tiles (`g-01` … `g-08`; assign: 5 food, 2 shop, 1 fun games). **Masonry** via CSS columns (`columns-2 lg:columns-3 gap-4`), alternating `aspect-[3/4]`, `aspect-square`, `aspect-[4/5]`. Fallback tiles: diagonal gradient (crunch → gold → char) with the emoji and label.
- GSAP `ScrollTrigger` reveal per tile (`start: "top 85%"`, `opacity 0, y 26 → 0`, `0.7s`, stagger `0.07s`); re-run on filter change using Framer `layout` instead of re-triggering GSAP.
- **Lightbox**: click opens fullscreen overlay (`z-[220]`, `bg-char/95`, `data-lenis-prevent`), `Escape` closes, `ArrowLeft/Right` and touch swipe navigate, counter `01 / 08`, caption. Focus trapped on close button.

---

## 10. Order & Contact (`OrderContactSection.tsx`, `#order`, cream)

Two columns on desktop (`grid-cols-12 gap-8`), stacked on mobile.

### 10.1 Left (`col-span-7`): Your Order + WhatsApp
- Card titled `"Your Takeaway Order"`:
  - If empty: `"Your order is empty. Spin the menu and add something crunchy."` + button to `menu`.
  - Else: list of items (`VegDot`, name, `−  qty  +`, line price, remove `Trash2`), `Subtotal`, `"Clear order"`.
  - Fields: `Name` (required), `Pickup time` (`select`: `"ASAP (15–20 min)"`, then 30-min slots between today's open and close, computed from `hours.ts`), `Notes` (optional textarea, `"No onion, extra spicy…"`).
  - Primary button `"Order on WhatsApp"` (disabled until name + at least 1 item), opens `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` in a new tab. Message built in `src/lib/whatsapp.ts`:
    ```
    Hi CRUNCH CULT! I'd like to place a takeaway order.
    Name: {name}
    Pickup: {pickup}
    Order:
    1x Chicken Crunchy Burger — ₹129
    2x Oreo Milkshake — ₹198
    Total: ₹327
    Notes: {notes}
    ```
  - Secondary `"Call to order"` (`tel:`). Inline validation messages, `aria-live` status. No payment, no account.
  - Small note: `"Pay at the counter on pickup. Demo only: orders are not actually placed."`

### 10.2 Right (`col-span-5`): Visit & Contact
- **Google Maps embed**: `<iframe src={"https://www.google.com/maps?q=" + encodeURIComponent(BUSINESS.mapQuery) + "&output=embed"} loading="lazy" className="aspect-[4/3] w-full rounded-2xl border-2 border-char">`, plus `"Get Directions"` button (`https://www.google.com/maps/dir/?api=1&destination=...`).
- Address, tap-to-call phone, email.
- **Timings table**: 7 rows (Sun–Sat), today highlighted (`bg-gold/60 font-bold`) using `Asia/Kolkata`, plus the live Open/Closed badge.
- Socials row (`Instagram`, `Facebook` lucide icons, `href="#"` placeholders).

---

## 11. Footer (`FooterSection.tsx`, `bg-char`, `border-t border-cream/10`)

- Tier 1: `BrandLogo`, tagline `"Crunch is a cult."`, small CTA `"Order on WhatsApp"`.
- Tier 2: nav buttons (`Home`, `Menu`, `Story`, `Gallery`, `Order`) + `"Back to Top"` (`ArrowUp`).
- Tier 3: giant translucent wordmark `CRUNCH CULT` (`font-display text-[16vw] lg:text-[12rem] leading-[0.85] text-cream/[0.07]`), copyright `"© 2026 CRUNCH CULT."`, demo note `"Demo website. Phone number and prices are placeholders."`
- Entrance: `whileInView` fade (`0.5s`, once).

`not-found.tsx`: `"404 — This page got eaten."`, `"Back to the crunch"` button linking `/`.

---

## 12. Accessibility & Performance

- One `<h1>` (hero, visually the giant word plus an `sr-only` `"CRUNCH CULT — Fried chicken, burgers and shakes takeaway"`), landmarks (`header`, `nav`, `main`, `footer`), visible focus rings (`outline-2 outline-gold`), tap targets `>= 40px`, body text contrast `>= 4.5:1`.
- `Escape` closes mobile menu and lightbox. Overlays use `role="dialog" aria-modal="true"`.
- Reduced motion handled in CSS, GSAP (`isReducedMotionPreferred()` / `matchMedia`), Lenis and Framer (`useReducedMotion()`).
- Animate only `transform`/`opacity`. Use `next/image` (or plain `<img>` with `width/height`) with `loading="lazy"` except the six hero layers (`fetchPriority="high"` for the first three). Layer WebP target `<= 120 KB` each.
- No horizontal scroll at `1440×900`, `1366×768`, `768×1024`, `390×844`, `360×780`.

---

## 13. Build Order (verify after each step)

1. Scaffold, strict TS, scripts, Tailwind v4 tokens, fonts → `npm run typecheck` passes.
2. `site-data.ts`, `menu-data.ts`, `format.ts`, `hours.ts`, `whatsapp.ts`, `PLACEHOLDERS.md`.
3. `OrderContext`, `SmoothScrollContext` (Lenis + GSAP ticker).
4. `Header`, `MobileMenu`, `WhatsAppFab`, `OrderBar`, `Footer`, `not-found`.
5. **`HeroExplode`** with SVG fallback burger first, confirm pin, explode, labels, reverse scroll, mobile, reduced motion. Only then wire the real layer images.
6. `IntroStrip`, `OfferMarquee`, `PopularStrip`.
7. **`MenuDial`**: desktop dial + drag + keyboard, then mobile semi-circle + swipe, then item list and veg filter.
8. `StorySection`, `GallerySection` (+ lightbox).
9. `OrderContactSection` (order list, WhatsApp message, map, timings).
10. Cross-link pass (Popular → Menu category, Marquee → Menu), GSAP cleanup pass, `ScrollTrigger.refresh()` once.
11. `npm run typecheck`, `npm run lint`, `npm run build` → 0 errors, `/` prerenders statically.

## 14. Final Acceptance Checklist

- Site runs with **no images at all** (SVG fallback burger, gradient plates and tiles) and with images dropped into `public/images/...`.
- Hero burger pins, explodes in 6 layers, shows 6 labels, and re-assembles on scroll up; mobile labels do not overflow the viewport.
- Dial rotates by drag, click, arrow keys and (mobile) swipe, always snaps to 60° steps, takes the shortest path, and keeps chip text upright.
- Veg/Non-veg toggle filters every category correctly.
- Adding items updates header badge, `OrderBar`, and the order card; state persists after refresh (`crunch_cult_order_v1`).
- WhatsApp button opens `wa.me` with the exact multi-line message and correct total.
- Open/Closed badge and today's row in the timings table follow `Asia/Kolkata`.
- `prefers-reduced-motion` shows a static exploded hero and an instant-snap dial.
- Build is clean; no lorem ipsum; no invented ratings, reviews or awards; all placeholders listed in `PLACEHOLDERS.md`.

---

## 15. First Reply Protocol

Before coding, reply with: (1) any assumption you made (one line), (2) the section order you will build, (3) confirmation that you will build the hero with the **SVG fallback first**. Then start building step 1 immediately.
