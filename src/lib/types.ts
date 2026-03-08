export type Category =
  | "top"
  | "bottom"
  | "dress"
  | "outerwear"
  | "shoes"
  | "accessory"
  | "bag"
  | "activewear"
  | "swimwear"
  | "other";

export type Occasion =
  | "work"
  | "casual"
  | "date-night"
  | "formal"
  | "weekend"
  | "other";

export type Season = "spring" | "summer" | "fall" | "winter" | "all-season";

export type Rating = "loved" | "liked" | "meh";

export type Vibe =
  | "minimalist"
  | "streetwear"
  | "classic"
  | "bohemian"
  | "edgy"
  | "romantic"
  | "sporty"
  | "preppy"
  | "glamorous"
  | "vintage"
  | "artsy"
  | "coastal"
  | "other";

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  colors: string[];
  occasions: Occasion[];
  season: Season;
  imageUrl: string | null;
  wearCount: number;
  createdAt: string;
}

export interface InspoImage {
  id: string;
  imageUrl: string;
  vibes: Vibe[];
  palette: string[];
  notes: string;
  createdAt: string;
}

export interface PastOutfit {
  id: string;
  imageUrl: string;
  rating: Rating;
  mappedItemIds: string[];
  notes: string;
  createdAt: string;
}

export interface GeneratedOutfit {
  id: string;
  items: ClothingItem[];
  occasion: Occasion;
  weather: WeatherInput;
  mood: string;
  reasoning: string;
  savedAt: string;
  note: string;
}

export interface WeatherInput {
  temp: number;
  condition: "sunny" | "cloudy" | "rainy" | "snowy" | "windy";
}

export interface AppData {
  closet: ClothingItem[];
  inspoImages: InspoImage[];
  pastOutfits: PastOutfit[];
  savedOutfits: GeneratedOutfit[];
}
