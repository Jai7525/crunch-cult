"use client";

import { useEffect, useState } from "react";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Minus,
  Navigation,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VegDot } from "@/components/ui/VegDot";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useOrder } from "@/context/OrderContext";
import { useSmoothScroll } from "@/context/SmoothScrollContext";
import { formatINR } from "@/lib/format";
import { getOpenStatus, getPickupSlots, getTodayDayIndex, getWeeklyTimings } from "@/lib/hours";
import { BUSINESS } from "@/lib/site-data";
import { buildOrderWhatsAppUrl } from "@/lib/whatsapp";

export function OrderContactSection() {
  const { items, subtotal, updateQty, clear } = useOrder();
  const { scrollToSection } = useSmoothScroll();

  const [customerName, setCustomerName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [pickupSlot, setPickupSlot] = useState("ASAP (15–20 min)");
  const [notes, setNotes] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const [slots, setSlots] = useState<string[]>(["ASAP (15–20 min)"]);
  const [todayIndex, setTodayIndex] = useState<number | null>(null);
  const [openStatus, setOpenStatus] = useState<{
    isOpen: boolean;
    label: string;
  } | null>(null);

  useEffect(() => {
    const refreshSchedule = () => {
      const nextSlots = getPickupSlots();
      setSlots(nextSlots);
      setPickupSlot((current) =>
        nextSlots.includes(current) ? current : nextSlots[0]
      );
      setTodayIndex(getTodayDayIndex());
      const status = getOpenStatus();
      setOpenStatus({ isOpen: status.isOpen, label: status.label });
    };
    refreshSchedule();
    const intervalId = window.setInterval(refreshSchedule, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const weeklyTimings = getWeeklyTimings();
  const telHref = `tel:${BUSINESS.phone.replace(/\s+/g, "")}`;
  const mapsEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    BUSINESS.mapQuery
  )}&output=embed`;
  const mapsDirectionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    BUSINESS.mapQuery
  )}`;

  const trimmedName = customerName.trim();
  const showNameError = nameTouched && trimmedName.length === 0;
  const canPlaceOrder = items.length > 0 && trimmedName.length > 0;

  const handleWhatsAppSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setNameTouched(true);
    if (items.length === 0) {
      setStatusMessage("Add at least one item from the menu before ordering.");
      return;
    }
    if (!trimmedName) {
      setStatusMessage("Please enter your name for the pickup order.");
      return;
    }

    const url = buildOrderWhatsAppUrl({
      name: trimmedName,
      pickup: pickupSlot,
      items,
      subtotal,
      notes,
    });
    setStatusMessage("Opening WhatsApp with your takeaway order.");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="order" className="scroll-mt-16 bg-cream py-16 text-char lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Takeaway & Location" title="Grab Your Crunch" />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left col-span-7: Your Takeaway Order */}
          <div className="min-w-0 lg:col-span-7">
            <form
              onSubmit={handleWhatsAppSubmit}
              noValidate
              className="rounded-2xl border-2 border-char bg-cream p-6 shadow-[6px_6px_0_#141210] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-char/15 pb-4">
                <h3 className="font-display text-3xl uppercase tracking-tight text-char">
                  Your Takeaway Order
                </h3>
                {items.length > 0 ? (
                  <button
                    type="button"
                    onClick={clear}
                    className="cursor-pointer text-xs font-bold uppercase tracking-wider text-chilli underline underline-offset-4 hover:text-char focus-visible:outline-2 focus-visible:outline-crunch"
                  >
                    Clear order
                  </button>
                ) : null}
              </div>

              {items.length === 0 ? (
                <div className="mt-6 rounded-xl border-2 border-dashed border-char/25 bg-cream/60 p-6 text-center">
                  <p className="text-base font-medium text-char/85">
                    Your order is empty. Spin the menu and add something
                    crunchy.
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSection("menu")}
                    className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-crunch px-6 py-2.5 font-display text-sm uppercase tracking-wide text-char transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char"
                  >
                    Explore Menu
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {items.map((line) => (
                    <div
                      key={line.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-char/15 bg-white/60 px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <VegDot isVeg={line.isVeg} />
                        <span className="truncate font-bold text-char">
                          {line.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center gap-1 rounded-full border-2 border-char bg-cream px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateQty(line.id, line.qty - 1)}
                            aria-label={`Decrease ${line.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-char hover:bg-gold"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="min-w-[18px] text-center text-xs font-bold">
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(line.id, line.qty + 1)}
                            aria-label={`Increase ${line.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-crunch text-char hover:bg-gold"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <span className="min-w-[60px] text-right text-sm font-bold text-char">
                          {formatINR(line.price * line.qty)}
                        </span>

                        <button
                          type="button"
                          onClick={() => updateQty(line.id, 0)}
                          aria-label={`Remove ${line.name}`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-chilli hover:bg-chilli/10 focus-visible:outline-2 focus-visible:outline-chilli"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between border-t-2 border-char/15 pt-3 font-display text-2xl uppercase">
                    <span>Subtotal</span>
                    <span className="text-[#C44200]">{formatINR(subtotal)}</span>
                  </div>
                </div>
              )}

              {/* Pickup details */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-bold uppercase tracking-wider text-char"
                  >
                    Name <span className="text-chilli">*</span>
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    aria-invalid={showNameError}
                    aria-describedby={showNameError ? "order-name-error" : undefined}
                    value={customerName}
                    onBlur={() => setNameTouched(true)}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (statusMessage) setStatusMessage("");
                    }}
                    placeholder="Your name"
                    className={`mt-1.5 min-h-[44px] w-full rounded-xl border-2 bg-white px-3.5 py-2 text-sm text-char placeholder:text-char/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crunch ${
                      showNameError ? "border-chilli" : "border-char"
                    }`}
                  />
                  {showNameError ? (
                    <p
                      id="order-name-error"
                      className="mt-1 text-xs font-bold text-chilli"
                    >
                      Please enter your name for pickup.
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="order-pickup"
                    className="block text-xs font-bold uppercase tracking-wider text-char"
                  >
                    Pickup time
                  </label>
                  <select
                    id="order-pickup"
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-char bg-white px-3.5 py-2 text-sm text-char focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crunch"
                  >
                    {slots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-bold uppercase tracking-wider text-char"
                >
                  Notes (optional)
                </label>
                <textarea
                  id="order-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="No onion, extra spicy…"
                  className="mt-1.5 w-full rounded-xl border-2 border-char bg-white px-3.5 py-2.5 text-sm text-char placeholder:text-char/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crunch"
                />
              </div>

              <div
                aria-live="polite"
                className="mt-3 min-h-[20px] text-xs font-bold text-chilli"
              >
                {statusMessage}
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={!canPlaceOrder}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-3 font-display text-base uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-char whitespace-nowrap ${
                    canPlaceOrder
                      ? "cursor-pointer bg-crunch text-char hover:bg-gold"
                      : "cursor-not-allowed bg-char/20 text-char/50"
                  }`}
                >
                  <WhatsAppIcon size={18} />
                  <span>Order on WhatsApp</span>
                </button>

                <a
                  href={telHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-char bg-transparent px-6 py-3 font-display text-base uppercase tracking-wide text-char transition-colors hover:bg-char hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crunch whitespace-nowrap"
                >
                  <Phone size={18} aria-hidden="true" />
                  <span>Call to order</span>
                </a>
              </div>

              <p className="mt-4 text-xs text-char/75">
                Pay at the counter on pickup. Demo only: orders are not
                actually placed.
              </p>
            </form>
          </div>

          {/* Right col-span-5: Visit & Contact */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="rounded-2xl border-2 border-char bg-cream p-5 shadow-[6px_6px_0_#141210]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-char bg-ash/10">
                <iframe
                  title="CRUNCH CULT location map"
                  src={mapsEmbedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="font-display text-xl uppercase tracking-tight text-char">
                  Visit &amp; Contact
                </span>
                <a
                  href={mapsDirectionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-char px-4 py-2 font-display text-xs uppercase tracking-wide text-cream transition-colors hover:bg-crunch hover:text-char focus-visible:outline-2 focus-visible:outline-crunch whitespace-nowrap"
                >
                  <Navigation size={14} aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              </div>

              <div className="mt-4 space-y-2.5 text-sm text-char/90">
                <p className="flex items-start gap-2.5">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-crunch" aria-hidden="true" />
                  <span>{BUSINESS.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone size={17} className="shrink-0 text-crunch" aria-hidden="true" />
                  <a
                    href={telHref}
                    className="font-bold underline decoration-char/30 underline-offset-4 hover:text-crunch"
                  >
                    {BUSINESS.phone}
                  </a>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail size={17} className="shrink-0 text-crunch" aria-hidden="true" />
                  <a
                    href={`mailto:${BUSINESS.email}`}
                    className="underline decoration-char/30 underline-offset-4 hover:text-crunch"
                  >
                    {BUSINESS.email}
                  </a>
                </p>
              </div>

              {/* Timings table */}
              <div className="mt-6 border-t-2 border-char/15 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-lg uppercase tracking-tight text-char">
                    Opening Hours (IST)
                  </h4>
                  {openStatus ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-char/20 bg-white px-2.5 py-1 text-xs font-bold text-char">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          openStatus.isOpen ? "bg-leaf" : "bg-chilli"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{openStatus.label}</span>
                    </span>
                  ) : null}
                </div>

                <ul className="mt-3 space-y-1 text-xs sm:text-sm">
                  {weeklyTimings.map((row) => {
                    const isToday = todayIndex === row.day;
                    return (
                      <li
                        key={row.day}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                          isToday ? "bg-gold/60 font-bold text-char" : "text-char/85"
                        }`}
                      >
                        <span>{row.dayName}</span>
                        <span>{row.hoursText}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Socials row */}
              <div className="mt-5 flex items-center gap-3 border-t-2 border-char/15 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-char/75">
                  Follow
                </span>
                <a
                  href="#"
                  aria-label="CRUNCH CULT on Instagram (placeholder)"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-char text-char transition-colors hover:bg-crunch focus-visible:outline-2 focus-visible:outline-crunch"
                >
                  <Instagram size={18} aria-hidden="true" />
                </a>
                <a
                  href="#"
                  aria-label="CRUNCH CULT on Facebook (placeholder)"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-char text-char transition-colors hover:bg-crunch focus-visible:outline-2 focus-visible:outline-crunch"
                >
                  <Facebook size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
