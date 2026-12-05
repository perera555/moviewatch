import Image from "next/image";
import type { Title } from "@/types/catalog";
import { cn } from "@/lib/utils";

/**
 * Renders a poster or backdrop. Uses TMDB artwork when present; otherwise a
 * generated cinematic gradient with the title, so the UI never shows broken images.
 */
export function Artwork({
  title,
  variant = "poster",
  className,
  priority,
  sizes,
}: {
  title: Title;
  variant?: "poster" | "backdrop";
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const src = variant === "poster" ? title.posterUrl : (title.backdropUrl ?? title.posterUrl);
  const [a, b] = title.palette;

  if (src) {
    return (
      <Image
        src={src}
        alt={title.title}
        fill
        unoptimized
        priority={priority}
        sizes={sizes ?? (variant === "poster" ? "200px" : "100vw")}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={title.title}
      className={cn("grain absolute inset-0 overflow-hidden", className)}
      style={{
        background: `radial-gradient(120% 80% at 80% 10%, ${b}cc, transparent 55%), radial-gradient(90% 70% at 10% 100%, ${b}55, transparent 60%), linear-gradient(160deg, ${a}, #07070a 85%)`,
      }}
    >
      {variant === "poster" && (
        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="font-display text-2xl leading-[0.95] tracking-wide text-white drop-shadow-lg">
            {title.title}
          </p>
          <p className="mt-1 text-[10px] tracking-[0.2em] text-white/60 uppercase">{title.genres[0]}</p>
        </div>
      )}
    </div>
  );
}
