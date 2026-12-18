type VegDotProps = {
  isVeg: boolean;
  className?: string;
  decorative?: boolean;
};

export function VegDot({
  isVeg,
  className = "",
  decorative = false,
}: VegDotProps) {
  const colorBorder = isVeg ? "border-leaf" : "border-chilli";
  const colorFill = isVeg ? "bg-leaf" : "bg-chilli";

  return (
    <span
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2 bg-cream ${colorBorder} ${className}`}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : isVeg ? "Vegetarian" : "Non-vegetarian"}
      title={decorative ? undefined : isVeg ? "Veg" : "Non-Veg"}
    >
      <span className={`h-2 w-2 rounded-full ${colorFill}`} />
    </span>
  );
}
