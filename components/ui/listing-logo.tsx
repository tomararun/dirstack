import Image from "next/image";
import { cn } from "@/lib/utils";

interface ListingLogoProps {
  src: string | null;
  name: string;
  /** Rendered size in pixels. */
  size: number;
  className?: string;
}

/** A listing's logo, or its initial on a tinted tile when it has none. */
export function ListingLogo({ src, name, size, className }: ListingLogoProps) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-primary/10 font-semibold text-primary",
        className
      )}
      style={{ fontSize: Math.max(12, Math.round(size * 0.42)) }}
      aria-hidden
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </div>
  );
}
