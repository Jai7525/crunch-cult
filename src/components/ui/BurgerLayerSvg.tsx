export type BurgerLayerKey =
  | "top-bun"
  | "sauce"
  | "lettuce-tomato"
  | "cheese"
  | "chicken-patty"
  | "bottom-bun";

type BurgerLayerSvgProps = {
  layer: BurgerLayerKey;
  className?: string;
};

const SESAME_SEEDS: Array<[number, number, number]> = [
  [455, 390, -18],
  [505, 360, 14],
  [560, 342, -8],
  [615, 338, 12],
  [675, 348, -14],
  [730, 372, 20],
  [425, 435, -24],
  [485, 422, 8],
  [545, 405, -12],
  [605, 398, 6],
  [665, 408, -16],
  [725, 425, 18],
  [775, 442, 25],
  [520, 458, -5],
];

const CRUMB_DOTS: Array<[number, number, number]> = [
  [355, 690, 8],
  [395, 735, 10],
  [440, 682, 7],
  [485, 742, 9],
  [530, 696, 11],
  [575, 730, 8],
  [625, 688, 10],
  [670, 740, 9],
  [715, 695, 8],
  [760, 732, 10],
  [805, 692, 7],
  [845, 734, 9],
  [415, 710, 6],
  [555, 755, 7],
  [690, 714, 6],
  [825, 710, 6],
];

export function BurgerLayerSvg({ layer, className = "" }: BurgerLayerSvgProps) {
  return (
    <svg
      viewBox="0 0 1200 1200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {layer === "top-bun" ? (
        <g>
          <path
            d="M280 485C280 358 418 300 600 300C782 300 920 358 920 485C920 508 902 520 874 520H326C298 520 280 508 280 485Z"
            fill="#E8A04A"
          />
          <ellipse
            cx="545"
            cy="372"
            rx="165"
            ry="38"
            transform="rotate(-8 545 372)"
            fill="#F7C97A"
          />
          {SESAME_SEEDS.map(([cx, cy, rot], idx) => (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx="12"
              ry="6"
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill="#FFF4E3"
            />
          ))}
        </g>
      ) : null}

      {layer === "sauce" ? (
        <path
          d="M310 532C350 518 390 546 432 532C474 518 515 548 558 532C600 518 642 548 685 532C728 518 770 548 814 532C848 520 876 528 890 538C896 544 892 556 880 558C852 560 830 544 802 556C768 564 736 544 700 558C662 566 626 544 590 558C552 566 516 544 480 558C442 566 406 544 370 558C336 564 316 556 306 548C300 542 302 535 310 532Z"
          fill="#D62828"
        />
      ) : null}

      {layer === "lettuce-tomato" ? (
        <g>
          <path
            d="M275 582L325 546L378 594L432 542L488 598L544 544L600 596L656 544L712 598L768 542L822 594L875 546L925 582L896 616L838 596L782 620L724 592L664 620L600 592L536 620L476 592L418 620L362 596L304 616L275 582Z"
            fill="#4CAF50"
          />
          <ellipse cx="465" cy="592" rx="115" ry="26" fill="#E53935" />
          <ellipse cx="735" cy="592" rx="115" ry="26" fill="#E53935" />
        </g>
      ) : null}

      {layer === "cheese" ? (
        <path
          d="M292 612L908 602L886 648L792 628L716 660L622 628L510 658L418 626L320 652L292 612Z"
          fill="#FFC22E"
        />
      ) : null}

      {layer === "chicken-patty" ? (
        <g>
          <rect x="268" y="650" width="664" height="130" rx="52" fill="#C8801E" />
          {CRUMB_DOTS.map(([cx, cy, r], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={r} fill="#8A5413" />
          ))}
        </g>
      ) : null}

      {layer === "bottom-bun" ? (
        <rect x="295" y="780" width="610" height="100" rx="34" fill="#E8A04A" />
      ) : null}
    </svg>
  );
}
