"use client";

import { useEffect, useState, type ReactNode } from "react";

type FoodImageProps = {
  src?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  fallbackEmoji?: string;
  fallbackLabel?: string;
  fallbackGradient?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  width?: number;
  height?: number;
  onImageReady?: () => void;
};

export function FoodImage({
  src,
  alt,
  className = "",
  fallback,
  fallbackEmoji = "🍔",
  fallbackLabel,
  fallbackGradient = "bg-gradient-to-br from-crunch via-gold to-char",
  loading = "lazy",
  fetchPriority,
  width,
  height,
  onImageReady,
}: FoodImageProps) {
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    setHasError(!src);
  }, [src]);

  if (hasError || !src) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center select-none ${fallbackGradient} ${className}`}
      >
        <span className="text-5xl sm:text-6xl leading-none" aria-hidden="true">
          {fallbackEmoji}
        </span>
        {fallbackLabel ? (
          <span className="font-display text-sm sm:text-base uppercase tracking-wide text-cream drop-shadow-[0_2px_0_rgba(20,18,16,0.75)]">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onLoad={() => onImageReady?.()}
      onError={() => {
        setHasError(true);
        onImageReady?.();
      }}
      className={className}
    />
  );
}
