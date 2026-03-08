"use client";

import { Sparkles, Trash2, Heart, ThumbsUp, Meh, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { DbImage } from "@/components/db-image";
import { colorNameToHex } from "@/lib/color-utils";
import { AddInspoDialog } from "@/components/add-inspo-dialog";
import { AddPastOutfitDialog } from "@/components/add-past-outfit-dialog";
import type { Rating } from "@/lib/types";

const ratingIcons: Record<Rating, typeof Heart> = {
  loved: Heart,
  liked: ThumbsUp,
  meh: Meh,
};

const ratingLabels: Record<Rating, string> = {
  loved: "Loved",
  liked: "Liked",
  meh: "Meh",
};

export default function StyleBoardPage() {
  const { data, deleteInspoImage, deletePastOutfit, updatePastOutfit } = useStore();

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Style Board</h1>
      </div>

      <Tabs defaultValue="inspo">
        <TabsList className="mb-6">
          <TabsTrigger value="inspo">
            Inspiration ({data.inspoImages.length})
          </TabsTrigger>
          <TabsTrigger value="outfits">
            Past Outfits ({data.pastOutfits.length})
          </TabsTrigger>
        </TabsList>

        {/* === Inspo Tab === */}
        <TabsContent value="inspo">
          <div className="mb-4">
            <AddInspoDialog />
          </div>

          {data.inspoImages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ImageIcon className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <p className="text-lg font-medium text-muted-foreground">
                No inspiration images yet
              </p>
              <p className="text-sm text-muted-foreground">
                Upload screenshots, saved photos, or Pinterest exports to build your style profile.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {data.inspoImages.map((img) => (
                <Card key={img.id} className="group relative overflow-hidden p-0">
                  <div className="relative aspect-[3/4] bg-muted">
                    <DbImage
                      imageId={img.imageUrl}
                      alt="Inspiration"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-start justify-end bg-black/0 p-2 opacity-0 transition-all group-hover:bg-black/20 group-hover:opacity-100">
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => deleteInspoImage(img.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-2.5">
                    {img.vibes.length > 0 && (
                      <div className="mb-1.5 flex flex-wrap gap-1">
                        {img.vibes.map((v) => (
                          <Badge key={v} variant="secondary" className="text-[10px] px-1.5 py-0">
                            {v}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {img.palette.length > 0 && (
                      <div className="flex gap-1">
                        {img.palette.map((color) => (
                          <span
                            key={color}
                            className="h-3 w-3 rounded-full border"
                            style={{ backgroundColor: colorNameToHex(color) }}
                            title={color}
                          />
                        ))}
                      </div>
                    )}
                    {img.notes && (
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {img.notes}
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* === Past Outfits Tab === */}
        <TabsContent value="outfits">
          <div className="mb-4">
            <AddPastOutfitDialog />
          </div>

          {data.pastOutfits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <ImageIcon className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <p className="text-lg font-medium text-muted-foreground">
                No past outfits yet
              </p>
              <p className="text-sm text-muted-foreground">
                Upload photos of outfits you&apos;ve worn to help the AI learn your style.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {data.pastOutfits.map((outfit) => {
                const RatingIcon = ratingIcons[outfit.rating];
                return (
                  <Card key={outfit.id} className="group relative overflow-hidden p-0">
                    <div className="relative aspect-[3/4] bg-muted">
                      <DbImage
                        imageId={outfit.imageUrl}
                        alt="Past outfit"
                        className="h-full w-full object-cover"
                      />
                      {/* Rating badge */}
                      <div className="absolute top-2 left-2">
                        <Badge variant="secondary" className="gap-1">
                          <RatingIcon className="h-3 w-3" />
                          {ratingLabels[outfit.rating]}
                        </Badge>
                      </div>
                      <div className="absolute inset-0 flex items-start justify-end bg-black/0 p-2 opacity-0 transition-all group-hover:bg-black/20 group-hover:opacity-100">
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => deletePastOutfit(outfit.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="p-2.5">
                      {/* Rating buttons to update */}
                      <div className="flex gap-1 mb-1">
                        {(["loved", "liked", "meh"] as Rating[]).map((r) => {
                          const Icon = ratingIcons[r];
                          return (
                            <button
                              key={r}
                              className={`rounded p-1 transition-colors ${
                                outfit.rating === r
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground hover:bg-accent"
                              }`}
                              onClick={() => updatePastOutfit(outfit.id, { rating: r })}
                              title={ratingLabels[r]}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </button>
                          );
                        })}
                      </div>
                      {outfit.mappedItemIds.length > 0 && (
                        <p className="text-[10px] text-muted-foreground">
                          {outfit.mappedItemIds.length} linked item{outfit.mappedItemIds.length !== 1 ? "s" : ""}
                        </p>
                      )}
                      {outfit.notes && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {outfit.notes}
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
