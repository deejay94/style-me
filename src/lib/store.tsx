"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  AppData,
  ClothingItem,
  InspoImage,
  PastOutfit,
  GeneratedOutfit,
} from "./types";
import { saveImagesBatch, deleteImage } from "./image-db";

const STORAGE_KEY = "style-ai-data";

const defaultData: AppData = {
  closet: [],
  inspoImages: [],
  pastOutfits: [],
  savedOutfits: [],
};

/** Returns true if the string looks like a base64 data URL (not a short ID). */
function isDataUrl(s: string | null): boolean {
  return !!s && s.startsWith("data:");
}

/**
 * Migrate existing base64 data URLs in AppData to IndexedDB.
 * Replaces inline data URLs with short image IDs.
 * Returns the cleaned data + a batch of images to persist.
 */
function extractInlineImages(appData: AppData): {
  cleaned: AppData;
  images: { id: string; dataUrl: string }[];
} {
  const images: { id: string; dataUrl: string }[] = [];

  function migrateUrl(url: string | null): string | null {
    if (!isDataUrl(url)) return url;
    const id = crypto.randomUUID();
    images.push({ id, dataUrl: url! });
    return id;
  }

  const closet = appData.closet.map((item) => ({
    ...item,
    imageUrl: migrateUrl(item.imageUrl),
  }));

  const inspoImages = appData.inspoImages.map((img) => ({
    ...img,
    imageUrl: migrateUrl(img.imageUrl) ?? img.imageUrl,
  }));

  const pastOutfits = appData.pastOutfits.map((o) => ({
    ...o,
    imageUrl: migrateUrl(o.imageUrl) ?? o.imageUrl,
  }));

  const savedOutfits = appData.savedOutfits.map((o) => ({
    ...o,
    items: o.items.map((item) => ({
      ...item,
      imageUrl: migrateUrl(item.imageUrl),
    })),
  }));

  return {
    cleaned: { closet, inspoImages, pastOutfits, savedOutfits },
    images,
  };
}

interface StoreContextType {
  data: AppData;
  // Closet
  addClothingItem: (item: ClothingItem) => void;
  updateClothingItem: (id: string, updates: Partial<ClothingItem>) => void;
  deleteClothingItem: (id: string) => void;
  // Inspo
  addInspoImage: (image: InspoImage) => void;
  deleteInspoImage: (id: string) => void;
  // Past Outfits
  addPastOutfit: (outfit: PastOutfit) => void;
  updatePastOutfit: (id: string, updates: Partial<PastOutfit>) => void;
  deletePastOutfit: (id: string) => void;
  // Saved Outfits
  saveOutfit: (outfit: GeneratedOutfit) => void;
  updateSavedOutfit: (id: string, updates: Partial<GeneratedOutfit>) => void;
  deleteSavedOutfit: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(defaultData);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage + migrate any inline images to IndexedDB
  useEffect(() => {
    async function load() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed: AppData = JSON.parse(stored);
          const { cleaned, images } = extractInlineImages(parsed);

          if (images.length > 0) {
            // Migrate images to IndexedDB
            await saveImagesBatch(images);
            // Persist cleaned (image-free) data back to localStorage
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
          }

          setData(images.length > 0 ? cleaned : parsed);
        }
      } catch {
        // ignore parse errors
      }
      setLoaded(true);
    }
    load();
  }, []);

  // Persist to localStorage on change (images are in IndexedDB, not here)
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, loaded]);

  // Closet
  const addClothingItem = useCallback((item: ClothingItem) => {
    setData((prev) => ({ ...prev, closet: [...prev.closet, item] }));
  }, []);

  const updateClothingItem = useCallback(
    (id: string, updates: Partial<ClothingItem>) => {
      setData((prev) => ({
        ...prev,
        closet: prev.closet.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      }));
    },
    []
  );

  const deleteClothingItem = useCallback((id: string) => {
    setData((prev) => {
      const item = prev.closet.find((i) => i.id === id);
      if (item?.imageUrl) deleteImage(item.imageUrl).catch(() => {});
      return { ...prev, closet: prev.closet.filter((i) => i.id !== id) };
    });
  }, []);

  // Inspo
  const addInspoImage = useCallback((image: InspoImage) => {
    setData((prev) => ({
      ...prev,
      inspoImages: [...prev.inspoImages, image],
    }));
  }, []);

  const deleteInspoImage = useCallback((id: string) => {
    setData((prev) => {
      const img = prev.inspoImages.find((i) => i.id === id);
      if (img?.imageUrl) deleteImage(img.imageUrl).catch(() => {});
      return { ...prev, inspoImages: prev.inspoImages.filter((i) => i.id !== id) };
    });
  }, []);

  // Past Outfits
  const addPastOutfit = useCallback((outfit: PastOutfit) => {
    setData((prev) => ({
      ...prev,
      pastOutfits: [...prev.pastOutfits, outfit],
    }));
  }, []);

  const updatePastOutfit = useCallback(
    (id: string, updates: Partial<PastOutfit>) => {
      setData((prev) => ({
        ...prev,
        pastOutfits: prev.pastOutfits.map((o) =>
          o.id === id ? { ...o, ...updates } : o
        ),
      }));
    },
    []
  );

  const deletePastOutfit = useCallback((id: string) => {
    setData((prev) => {
      const outfit = prev.pastOutfits.find((o) => o.id === id);
      if (outfit?.imageUrl) deleteImage(outfit.imageUrl).catch(() => {});
      return { ...prev, pastOutfits: prev.pastOutfits.filter((o) => o.id !== id) };
    });
  }, []);

  // Saved Outfits
  const saveOutfit = useCallback((outfit: GeneratedOutfit) => {
    setData((prev) => ({
      ...prev,
      savedOutfits: [...prev.savedOutfits, outfit],
    }));
  }, []);

  const updateSavedOutfit = useCallback(
    (id: string, updates: Partial<GeneratedOutfit>) => {
      setData((prev) => ({
        ...prev,
        savedOutfits: prev.savedOutfits.map((o) =>
          o.id === id ? { ...o, ...updates } : o
        ),
      }));
    },
    []
  );

  const deleteSavedOutfit = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      savedOutfits: prev.savedOutfits.filter((o) => o.id !== id),
    }));
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <StoreContext.Provider
      value={{
        data,
        addClothingItem,
        updateClothingItem,
        deleteClothingItem,
        addInspoImage,
        deleteInspoImage,
        addPastOutfit,
        updatePastOutfit,
        deletePastOutfit,
        saveOutfit,
        updateSavedOutfit,
        deleteSavedOutfit,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
