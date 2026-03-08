"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  AppData,
  ClothingItem,
  InspoImage,
  PastOutfit,
  GeneratedOutfit,
} from "./types";

const STORAGE_KEY = "style-ai-data";

const defaultData: AppData = {
  closet: [],
  inspoImages: [],
  pastOutfits: [],
  savedOutfits: [],
};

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

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setData(JSON.parse(stored));
      }
    } catch {
      // ignore parse errors
    }
    setLoaded(true);
  }, []);

  // Persist to localStorage on change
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
    setData((prev) => ({
      ...prev,
      closet: prev.closet.filter((item) => item.id !== id),
    }));
  }, []);

  // Inspo
  const addInspoImage = useCallback((image: InspoImage) => {
    setData((prev) => ({
      ...prev,
      inspoImages: [...prev.inspoImages, image],
    }));
  }, []);

  const deleteInspoImage = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      inspoImages: prev.inspoImages.filter((img) => img.id !== id),
    }));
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
    setData((prev) => ({
      ...prev,
      pastOutfits: prev.pastOutfits.filter((o) => o.id !== id),
    }));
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
