"use client";

import { useState, useEffect } from "react";
import { ImageIcon } from "lucide-react";
import { getImage } from "@/lib/image-db";

/**
 * Hook to resolve an image ID to a displayable data URL from IndexedDB.
 * Returns the data URL string, or null while loading / if not found.
 */
export function useImageUrl(imageId: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageId) {
      setUrl(null);
      return;
    }

    let cancelled = false;
    getImage(imageId).then((dataUrl) => {
      if (!cancelled) setUrl(dataUrl);
    });

    return () => {
      cancelled = true;
    };
  }, [imageId]);

  return url;
}

/**
 * Image component that loads from IndexedDB by image ID.
 * Shows a placeholder icon when no image is available.
 */
export function DbImage({
  imageId,
  alt,
  className,
  placeholderClassName,
  placeholderIconSize = "h-10 w-10",
}: {
  imageId: string | null;
  alt: string;
  className?: string;
  placeholderClassName?: string;
  placeholderIconSize?: string;
}) {
  const url = useImageUrl(imageId);

  if (!imageId) {
    return (
      <div className={placeholderClassName ?? "flex h-full items-center justify-center"}>
        <ImageIcon className={`${placeholderIconSize} text-muted-foreground/30`} />
      </div>
    );
  }

  if (!url) {
    // Loading state — show subtle placeholder
    return (
      <div className={placeholderClassName ?? "flex h-full items-center justify-center"}>
        <div className={`${placeholderIconSize} animate-pulse rounded bg-muted-foreground/10`} />
      </div>
    );
  }

  return <img src={url} alt={alt} className={className} />;
}
