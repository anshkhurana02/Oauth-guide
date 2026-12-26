"use client";
import { useEffect, useRef, useState } from "react";

// Tries Composio's logo, then the website's own icon, then falls back to the first letter.
export function AppLogo({ name, website, composioSlug, size = 40 }: { name: string; website: string; composioSlug?: string; size?: number }) {
  let host = "";
  try { host = new URL(website).hostname; } catch { /* no website known */ }
  const sources = [
    composioSlug && `https://logos.composio.dev/api/${composioSlug}`,
    host && `https://www.google.com/s2/favicons?domain=${host}&sz=128`,
  ].filter(Boolean) as string[];
  const [index, setIndex] = useState(0);
  const image = useRef<HTMLImageElement>(null);
  // An image can fail before React starts listening, so check once after loading.
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth === 0) setIndex((i) => i + 1);
  }, [index]);

  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-lg bg-white" style={{ width: size, height: size }} aria-hidden>
      {sources[index] ? (
        <img key={sources[index]} ref={image} src={sources[index]} alt="" width={size * 0.7} height={size * 0.7} className="object-contain" style={{ width: size * 0.7, height: size * 0.7 }} onError={() => setIndex(index + 1)} />
      ) : (
        <b className="font-display text-paper" style={{ fontSize: size * 0.5 }}>{name.charAt(0).toUpperCase()}</b>
      )}
    </span>
  );
}
