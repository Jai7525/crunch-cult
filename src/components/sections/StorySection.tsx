import { Check, Flame, Layers, Timer } from "lucide-react";
import { FoodImage } from "@/components/ui/FoodImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { STORY_PROMISES, STORY_STEPS } from "@/lib/site-data";

const STEP_ICONS = {
  Flame,
  Layers,
  Timer,
} as const;

export function StorySection() {
  return (
    <section id="story" className="scroll-mt-16 bg-cream py-16 text-char lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="Our Story" title="Why Cult?" />

            <div className="mt-6 space-y-4 text-base leading-relaxed text-char/85 sm:text-lg">
              <p>
                We started as a small neighbourhood takeaway counter with one
                obsession: getting fried chicken and crispy burgers into your
                hands while the crust still crackles. No soggy heat-lamp trays,
                no shortcuts — every batch hits hot oil only when your ticket
                lands.
              </p>
              <p>
                Built for quick pickups, family cravings, and late-evening
                runs, CRUNCH CULT pairs bold street spice with ice-cold shakes,
                Royal Falooda, and a dedicated kids fun games corner so waiting
                for your bag feels like half the fun.
              </p>
            </div>

            {/* Promise strip */}
            <ul className="mt-7 flex flex-wrap gap-3">
              {STORY_PROMISES.map((promise) => (
                <li
                  key={promise}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-char bg-gold/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-char sm:text-sm"
                >
                  <Check size={15} strokeWidth={3} aria-hidden="true" />
                  <span>{promise}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Polaroid photo slot */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm -rotate-2 rounded-2xl border-2 border-char bg-cream p-3 pb-6 shadow-[8px_8px_0_#141210]">
              <div className="aspect-[3/4] overflow-hidden rounded-xl border-2 border-char bg-ash">
                <FoodImage
                  src="/images/gallery/g-01.webp"
                  alt="CRUNCH CULT takeaway counter"
                  width={750}
                  height={1000}
                  fallbackEmoji="🏪"
                  fallbackLabel="Photo coming soon"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-3 text-center font-display text-lg uppercase tracking-wide text-char">
                Fresh out of the fryer · Takeaway only
              </p>
            </div>
          </div>
        </div>

        {/* The Crunch Method 3-step row */}
        <div className="mt-14">
          <h3 className="font-display text-2xl uppercase tracking-tight text-char sm:text-3xl">
            The Crunch Method
          </h3>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {STORY_STEPS.map((item) => {
              const Icon = STEP_ICONS[item.icon];
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border-2 border-char bg-cream p-6 shadow-[6px_6px_0_#141210] transition-transform duration-150 hover:-translate-y-1 hover:shadow-[8px_8px_0_#141210]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl text-[#C44200]">
                      {item.step}
                    </span>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-char bg-gold text-char">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                  </div>
                  <h4 className="mt-4 font-display text-2xl uppercase tracking-tight text-char">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-char/85">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
