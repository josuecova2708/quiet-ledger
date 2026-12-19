/** Turns a YouTube or Vimeo page URL into an autoplaying embed URL. Returns null if unsupported. */
export function toEmbedUrl(raw: string): string | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      host === "youtu.be"
        ? parts[0]
        : url.searchParams.get("v") ??
          (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : undefined);
    if (!id || !/^[\w-]{6,}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parts.find((p) => /^\d+$/.test(p));
    if (!id) return null;
    return `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;
  }

  return null;
}
