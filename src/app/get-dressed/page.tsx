"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  Wand2,
  RefreshCw,
  Shuffle,
  Bookmark,
  Info,
  ImageIcon,
  Sun,
  Cloud,
  CloudRain,
  Snowflake,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { colorNameToHex } from "@/lib/color-utils";
import {
  generateOutfit,
  swapSlotItem,
  type GenerationInput,
  type GeneratedOutfitResult,
} from "@/lib/outfit-engine";
import type { Occasion, WeatherInput, GeneratedOutfit, ClothingItem } from "@/lib/types";

const OCCASIONS: { value: Occasion; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "casual", label: "Casual" },
  { value: "date-night", label: "Date Night" },
  { value: "formal", label: "Formal" },
  { value: "weekend", label: "Weekend" },
  { value: "other", label: "Other" },
];

const WEATHER_CONDITIONS: {
  value: WeatherInput["condition"];
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "sunny", label: "Sunny", icon: Sun },
  { value: "cloudy", label: "Cloudy", icon: Cloud },
  { value: "rainy", label: "Rainy", icon: CloudRain },
  { value: "snowy", label: "Snowy", icon: Snowflake },
  { value: "windy", label: "Windy", icon: Wind },
];

export default function GetDressedPage() {
  const { data, saveOutfit } = useStore();

  const [occasion, setOccasion] = useState<Occasion>("casual");
  const [weather, setWeather] = useState<WeatherInput>({
    temp: 70,
    condition: "sunny",
  });
  const [mood, setMood] = useState("");
  const [result, setResult] = useState<GeneratedOutfitResult | null>(null);
  const [showReasoning, setShowReasoning] = useState(false);
  const [saved, setSaved] = useState(false);

  const getInput = useCallback(
    (): GenerationInput => ({
      closet: data.closet,
      occasion,
      weather,
      mood,
      inspoImages: data.inspoImages,
      pastOutfits: data.pastOutfits,
    }),
    [data, occasion, weather, mood]
  );

  const handleGenerate = () => {
    const output = generateOutfit(getInput());
    setResult(output);
    setSaved(false);
    setShowReasoning(false);
  };

  const handleRegenerate = () => {
    handleGenerate();
  };

  const handleSwap = (index: number) => {
    if (!result) return;
    const newItem = swapSlotItem(getInput(), result.items, index);
    if (newItem) {
      const newItems = [...result.items];
      newItems[index] = newItem;
      setResult({ ...result, items: newItems });
      setSaved(false);
    }
  };

  const handleSave = () => {
    if (!result || result.items.length === 0) return;
    const outfit: GeneratedOutfit = {
      id: crypto.randomUUID(),
      items: result.items,
      occasion,
      weather,
      mood,
      reasoning: result.reasoning,
      savedAt: new Date().toISOString(),
      note: "",
    };
    saveOutfit(outfit);
    setSaved(true);
  };

  const hasItems = data.closet.length > 0;

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Wand2 className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Get Dressed</h1>
      </div>

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Wand2 className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium text-muted-foreground">
            Your closet is empty
          </p>
          <p className="mb-4 text-sm text-muted-foreground">
            Add items to your closet first, then come back to generate outfits.
          </p>
          <Link href="/closet">
            <Button>Go to Closet</Button>
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Controls */}
          <Card className="p-5">
            <div className="space-y-4">
              {/* Occasion */}
              <div>
                <Label className="mb-2 block">Occasion</Label>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map(({ value, label }) => (
                    <Badge
                      key={value}
                      variant={occasion === value ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setOccasion(value)}
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Weather */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Label htmlFor="temp" className="mb-2 block">Temperature (°F)</Label>
                  <Input
                    id="temp"
                    type="number"
                    value={weather.temp}
                    onChange={(e) =>
                      setWeather((w) => ({ ...w, temp: Number(e.target.value) }))
                    }
                    className="w-24"
                  />
                </div>
                <div className="flex gap-1.5">
                  {WEATHER_CONDITIONS.map(({ value, label, icon: Icon }) => (
                    <Button
                      key={value}
                      variant={weather.condition === value ? "default" : "outline"}
                      size="icon"
                      onClick={() =>
                        setWeather((w) => ({ ...w, condition: value }))
                      }
                      title={label}
                    >
                      <Icon className="h-4 w-4" />
                    </Button>
                  ))}
                </div>
              </div>

              {/* Mood */}
              <div>
                <Label htmlFor="mood" className="mb-2 block">Mood / Vibe (optional)</Label>
                <Textarea
                  id="mood"
                  placeholder='e.g. "I want to feel powerful today"'
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  rows={1}
                />
              </div>

              <Button onClick={handleGenerate} size="lg" className="w-full">
                <Wand2 className="mr-2 h-5 w-5" />
                Generate Outfit
              </Button>
            </div>
          </Card>

          {/* Result */}
          {result && (
            <Card className="p-5">
              {result.items.length === 0 ? (
                <p className="text-center text-muted-foreground">
                  {result.reasoning}
                </p>
              ) : (
                <>
                  {/* Flat-lay grid */}
                  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {result.items.map((item, i) => (
                      <div key={`${item.id}-${i}`} className="group relative">
                        <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                            </div>
                          )}
                          {/* Swap button */}
                          <button
                            className="absolute bottom-2 right-2 rounded-full bg-background/90 p-1.5 opacity-0 shadow transition-opacity group-hover:opacity-100"
                            onClick={() => handleSwap(i)}
                            title="Swap this item"
                          >
                            <Shuffle className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-1.5">
                          <p className="truncate text-sm font-medium">{item.name}</p>
                          <p className="text-xs capitalize text-muted-foreground">
                            {item.category}
                          </p>
                          {item.colors.length > 0 && (
                            <div className="mt-1 flex gap-1">
                              {item.colors.slice(0, 3).map((c) => (
                                <span
                                  key={c}
                                  className="h-2.5 w-2.5 rounded-full border"
                                  style={{ backgroundColor: colorNameToHex(c) }}
                                  title={c}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={handleRegenerate}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Regenerate
                    </Button>
                    <Button
                      variant={saved ? "secondary" : "default"}
                      onClick={handleSave}
                      disabled={saved}
                    >
                      <Bookmark className="mr-2 h-4 w-4" />
                      {saved ? "Saved!" : "Save Outfit"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setShowReasoning(!showReasoning)}
                    >
                      <Info className="mr-2 h-4 w-4" />
                      {showReasoning ? "Hide" : "Why this outfit?"}
                    </Button>
                  </div>

                  {/* Reasoning */}
                  {showReasoning && (
                    <div className="mt-4 rounded-lg bg-muted/50 p-4">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {result.reasoning}
                      </p>
                    </div>
                  )}
                </>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
