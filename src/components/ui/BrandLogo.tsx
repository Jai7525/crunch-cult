"use client";

type BrandLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
};

export function BrandEmblem({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="8"
        fill="#FF6A1A"
        stroke="#FFC22E"
        strokeWidth="1.5"
      />
      <path
        d="M8.5 14.5C8.5 10.2 12.6 7.5 18 7.5C23.4 7.5 27.5 10.2 27.5 14.5H8.5Z"
        fill="#141210"
      />
      <rect x="7.5" y="16.4" width="21" height="4.2" rx="2.1" fill="#141210" />
      <path
        d="M8.5 22.4H27.5V24.4C27.5 26.7 25.5 28.5 23 28.5H13C10.5 28.5 8.5 26.7 8.5 24.4V22.4Z"
        fill="#141210"
      />
      <path
        d="M20.6 6.2L13.2 17.6H17.8L15.4 29.8L23.8 16.8H19L20.6 6.2Z"
        fill="#FFC22E"
        stroke="#FF6A1A"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({ className = "", size = "md" }: BrandLogoProps) {
  const textSize =
    size === "xl"
      ? "text-4xl sm:text-6xl"
      : size === "lg"
      ? "text-3xl sm:text-4xl"
      : size === "sm"
      ? "text-xl"
      : "text-2xl";

  const badgePad =
    size === "xl"
      ? "px-2.5 py-1"
      : size === "lg"
      ? "px-2 py-0.5"
      : "px-1.5 py-0.5";

  const emblemSize =
    size === "xl" ? 44 : size === "lg" ? 34 : size === "sm" ? 22 : 24;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-display uppercase tracking-tight leading-none select-none sm:gap-2 ${textSize} ${className}`}
    >
      <BrandEmblem size={emblemSize} />
      <span className="text-cream">CRUNCH</span>
      <span
        className={`-rotate-2 rounded-md border border-gold/60 bg-crunch text-char leading-none ${badgePad}`}
      >
        CULT
      </span>
    </span>
  );
}
