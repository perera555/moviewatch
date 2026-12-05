export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatRuntime(minutes?: number) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function titleHref(t: { kind: "movie" | "series"; slug: string }) {
  return t.kind === "movie" ? `/movie/${t.slug}` : `/series/${t.slug}`;
}
