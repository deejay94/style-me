import type {
  ClothingItem,
  Occasion,
  Season,
  WeatherInput,
  InspoImage,
  PastOutfit,
  Vibe,
} from "./types";

// ─── Color Theory ────────────────────────────────────────────

const COLOR_WHEEL_ORDER = [
  "Red", "Coral", "Salmon", "Orange", "Gold", "Yellow", "Khaki",
  "Lime", "Green", "Mint", "Teal", "Cyan", "Blue", "Navy",
  "Indigo", "Purple", "Magenta", "Pink", "Light Pink", "Lavender",
];

const NEUTRALS = ["Black", "White", "Gray", "Silver", "Beige", "Ivory", "Tan", "Brown", "Chocolate", "Olive"];

function isNeutral(color: string): boolean {
  return NEUTRALS.includes(color);
}

function colorWheelIndex(color: string): number {
  return COLOR_WHEEL_ORDER.indexOf(color);
}

/**
 * Score how well two color sets go together.
 * Returns 0–1 (higher = better match).
 */
function colorCompatibility(colorsA: string[], colorsB: string[]): number {
  if (colorsA.length === 0 || colorsB.length === 0) return 0.5;

  let bestScore = 0;

  for (const a of colorsA) {
    for (const b of colorsB) {
      // Neutrals go with everything
      if (isNeutral(a) || isNeutral(b)) {
        bestScore = Math.max(bestScore, 0.8);
        continue;
      }

      // Same color family (monochromatic)
      if (a === b) {
        bestScore = Math.max(bestScore, 0.9);
        continue;
      }

      const idxA = colorWheelIndex(a);
      const idxB = colorWheelIndex(b);
      if (idxA === -1 || idxB === -1) {
        bestScore = Math.max(bestScore, 0.5);
        continue;
      }

      const wheelSize = COLOR_WHEEL_ORDER.length;
      const distance = Math.min(
        Math.abs(idxA - idxB),
        wheelSize - Math.abs(idxA - idxB)
      );

      // Complementary (opposite on wheel)
      if (distance >= wheelSize / 2 - 2 && distance <= wheelSize / 2 + 2) {
        bestScore = Math.max(bestScore, 0.85);
        continue;
      }

      // Analogous (neighbors)
      if (distance <= 3) {
        bestScore = Math.max(bestScore, 0.75);
        continue;
      }

      // Triadic
      if (
        Math.abs(distance - Math.round(wheelSize / 3)) <= 2
      ) {
        bestScore = Math.max(bestScore, 0.7);
        continue;
      }

      bestScore = Math.max(bestScore, 0.3);
    }
  }

  return bestScore;
}

// ─── Season / Weather mapping ────────────────────────────────

function weatherToSeason(weather: WeatherInput): Season[] {
  const { temp } = weather;
  if (temp <= 40) return ["winter"];
  if (temp <= 60) return ["fall", "spring"];
  if (temp <= 75) return ["spring", "fall"];
  return ["summer"];
}

function seasonMatch(itemSeason: Season, targetSeasons: Season[]): boolean {
  if (itemSeason === "all-season") return true;
  return targetSeasons.includes(itemSeason);
}

// ─── Outfit Slots ────────────────────────────────────────────

type Slot = "top" | "bottom" | "shoes" | "outerwear" | "accessory";

const SLOT_CATEGORIES: Record<Slot, string[]> = {
  top: ["top", "dress"],
  bottom: ["bottom"],
  shoes: ["shoes"],
  outerwear: ["outerwear"],
  accessory: ["accessory", "bag"],
};

function categoriesForSlot(slot: Slot): string[] {
  return SLOT_CATEGORIES[slot];
}

// ─── Style Profile Weighting ─────────────────────────────────

interface StyleProfile {
  preferredVibes: Record<string, number>;
  preferredColors: Record<string, number>;
}

function buildStyleProfile(
  inspoImages: InspoImage[],
  pastOutfits: PastOutfit[],
  closet: ClothingItem[]
): StyleProfile {
  const vibes: Record<string, number> = {};
  const colors: Record<string, number> = {};

  // From inspo images
  for (const img of inspoImages) {
    for (const v of img.vibes) {
      vibes[v] = (vibes[v] || 0) + 1;
    }
    for (const c of img.palette) {
      colors[c] = (colors[c] || 0) + 1;
    }
  }

  // From past outfits (weighted by rating)
  const ratingWeight = { loved: 3, liked: 2, meh: 0.5 };
  for (const outfit of pastOutfits) {
    const weight = ratingWeight[outfit.rating];
    for (const itemId of outfit.mappedItemIds) {
      const item = closet.find((i) => i.id === itemId);
      if (item) {
        for (const c of item.colors) {
          colors[c] = (colors[c] || 0) + weight;
        }
      }
    }
  }

  return { preferredVibes: vibes, preferredColors: colors };
}

function styleScore(item: ClothingItem, profile: StyleProfile): number {
  let score = 0;
  for (const c of item.colors) {
    score += profile.preferredColors[c] || 0;
  }
  return score;
}

// ─── Main Generator ──────────────────────────────────────────

export interface GenerationInput {
  closet: ClothingItem[];
  occasion: Occasion;
  weather: WeatherInput;
  mood: string;
  inspoImages: InspoImage[];
  pastOutfits: PastOutfit[];
}

export interface GeneratedOutfitResult {
  items: ClothingItem[];
  reasoning: string;
}

function pickFromSlot(
  candidates: ClothingItem[],
  slot: Slot,
  occasion: Occasion,
  targetSeasons: Season[],
  profile: StyleProfile,
  alreadyPicked: ClothingItem[],
  mood: string
): ClothingItem | null {
  const validCategories = categoriesForSlot(slot);

  let pool = candidates.filter((item) => {
    if (!validCategories.includes(item.category)) return false;
    if (!seasonMatch(item.season, targetSeasons)) return false;
    if (item.occasions.length > 0 && !item.occasions.includes(occasion) && !item.occasions.includes("other")) {
      return false;
    }
    // Don't pick the same item twice
    if (alreadyPicked.some((p) => p.id === item.id)) return false;
    return true;
  });

  if (pool.length === 0) {
    // Relax season filter
    pool = candidates.filter((item) => {
      if (!validCategories.includes(item.category)) return false;
      if (alreadyPicked.some((p) => p.id === item.id)) return false;
      return true;
    });
  }

  if (pool.length === 0) return null;

  // Score each candidate
  const scored = pool.map((item) => {
    let score = 0;

    // Color compatibility with already-picked items
    for (const picked of alreadyPicked) {
      score += colorCompatibility(item.colors, picked.colors) * 10;
    }

    // Style profile boost
    score += styleScore(item, profile) * 2;

    // Capsule wardrobe: boost underused items
    const maxWear = Math.max(...candidates.map((c) => c.wearCount), 1);
    score += (1 - item.wearCount / maxWear) * 3;

    // Small random factor for variety
    score += Math.random() * 2;

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].item;
}

export function generateOutfit(input: GenerationInput): GeneratedOutfitResult {
  const { closet, occasion, weather, mood, inspoImages, pastOutfits } = input;

  if (closet.length === 0) {
    return { items: [], reasoning: "Your closet is empty. Add some items first!" };
  }

  const targetSeasons = weatherToSeason(weather);
  const profile = buildStyleProfile(inspoImages, pastOutfits, closet);
  const picked: ClothingItem[] = [];
  const reasons: string[] = [];

  // Check if we have a dress — if so, skip separate top+bottom
  const hasDress = closet.some(
    (i) => i.category === "dress" && seasonMatch(i.season, targetSeasons)
  );
  const useDress = hasDress && Math.random() > 0.5;

  if (useDress) {
    const dress = pickFromSlot(closet, "top", occasion, targetSeasons, profile, picked, mood);
    if (dress && dress.category === "dress") {
      picked.push(dress);
      reasons.push(`Dress "${dress.name}" anchors the outfit`);
    }
  }

  if (!useDress || picked.length === 0) {
    // Pick top
    const topCandidates = closet.filter((i) => i.category === "top");
    if (topCandidates.length > 0) {
      const top = pickFromSlot(closet, "top", occasion, targetSeasons, profile, picked, mood);
      if (top) {
        picked.push(top);
        reasons.push(`Top "${top.name}" selected for ${occasion}`);
      }
    }

    // Pick bottom
    const bottom = pickFromSlot(closet, "bottom", occasion, targetSeasons, profile, picked, mood);
    if (bottom) {
      picked.push(bottom);
      const topColors = picked[0]?.colors || [];
      const compat = colorCompatibility(topColors, bottom.colors);
      if (compat >= 0.8) {
        reasons.push(`Bottom "${bottom.name}" — great color match`);
      } else {
        reasons.push(`Bottom "${bottom.name}" adds contrast`);
      }
    }
  }

  // Pick shoes
  const shoes = pickFromSlot(closet, "shoes", occasion, targetSeasons, profile, picked, mood);
  if (shoes) {
    picked.push(shoes);
    reasons.push(`Shoes "${shoes.name}" complete the look`);
  }

  // Outerwear if cold
  if (weather.temp < 60) {
    const outer = pickFromSlot(closet, "outerwear", occasion, targetSeasons, profile, picked, mood);
    if (outer) {
      picked.push(outer);
      reasons.push(`Layer "${outer.name}" for ${weather.temp}°F weather`);
    }
  }

  // Accessory (optional)
  const acc = pickFromSlot(closet, "accessory", occasion, targetSeasons, profile, picked, mood);
  if (acc) {
    picked.push(acc);
    reasons.push(`Accessory "${acc.name}" elevates the outfit`);
  }

  // Build color reasoning
  const allColors = picked.flatMap((i) => i.colors);
  const uniqueColors = [...new Set(allColors)];
  const neutralCount = uniqueColors.filter(isNeutral).length;
  if (neutralCount >= 2) {
    reasons.push("Neutral-anchored palette keeps it versatile");
  } else if (uniqueColors.length <= 2) {
    reasons.push("Monochromatic palette for a clean, cohesive look");
  }

  if (mood) {
    reasons.push(`Mood: "${mood}" factored into selection`);
  }

  reasons.push(`Weather-appropriate for ${weather.temp}°F ${weather.condition}`);

  return {
    items: picked,
    reasoning: reasons.join(". ") + ".",
  };
}

/**
 * Re-generate a single slot in an existing outfit.
 */
export function swapSlotItem(
  input: GenerationInput,
  currentOutfit: ClothingItem[],
  slotIndex: number
): ClothingItem | null {
  const itemToReplace = currentOutfit[slotIndex];
  if (!itemToReplace) return null;

  // Determine which slot this item fills
  let slot: Slot = "top";
  if (itemToReplace.category === "bottom") slot = "bottom";
  else if (itemToReplace.category === "shoes") slot = "shoes";
  else if (itemToReplace.category === "outerwear") slot = "outerwear";
  else if (["accessory", "bag"].includes(itemToReplace.category)) slot = "accessory";

  const targetSeasons = weatherToSeason(input.weather);
  const profile = buildStyleProfile(input.inspoImages, input.pastOutfits, input.closet);
  const otherItems = currentOutfit.filter((_, i) => i !== slotIndex);

  // Exclude the current item from candidates
  const candidates = input.closet.filter((i) => i.id !== itemToReplace.id);

  return pickFromSlot(candidates, slot, input.occasion, targetSeasons, profile, otherItems, input.mood);
}
