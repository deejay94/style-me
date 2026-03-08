"use client";

import { useState, useRef } from "react";
import { Plus, X, ImageIcon, Heart, ThumbsUp, Meh } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { fileToDataUrl } from "@/lib/color-utils";
import { saveImage } from "@/lib/image-db";
import type { Rating, PastOutfit } from "@/lib/types";

const RATINGS: { value: Rating; label: string; icon: typeof Heart }[] = [
  { value: "loved", label: "Loved", icon: Heart },
  { value: "liked", label: "Liked", icon: ThumbsUp },
  { value: "meh", label: "Meh", icon: Meh },
];

export function AddPastOutfitDialog() {
  const { addPastOutfit, data } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const [imageId, setImageId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rating, setRating] = useState<Rating>("liked");
  const [mappedItemIds, setMappedItemIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const resetForm = () => {
    setImageId(null);
    setPreviewUrl(null);
    setRating("liked");
    setMappedItemIds([]);
    setNotes("");
    setIsProcessing(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const id = crypto.randomUUID();
      await saveImage(id, dataUrl);
      setImageId(id);
      setPreviewUrl(dataUrl);
    } catch {
      // ignore
    }
    setIsProcessing(false);
  };

  const toggleMappedItem = (id: string) => {
    setMappedItemIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    if (!imageId) return;

    const outfit: PastOutfit = {
      id: crypto.randomUUID(),
      imageUrl: imageId,
      rating,
      mappedItemIds,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    addPastOutfit(outfit);
    resetForm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
      <DialogTrigger render={<Button variant="outline" />}>
        <Plus className="mr-2 h-4 w-4" />
        Add Past Outfit
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle>Add Past Outfit</DialogTitle>
        <DialogDescription className="sr-only">
          Upload a photo of a past outfit and rate it
        </DialogDescription>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Image Upload */}
          <div>
            <Label className="mb-2 block">Outfit Photo</Label>
            <div
              className="relative flex h-48 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-colors hover:border-muted-foreground/50"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Outfit preview"
                    className="h-full w-full rounded-lg object-contain"
                  />
                  <button
                    className="absolute top-2 right-2 rounded-full bg-background/80 p-1"
                    onClick={(e) => { e.stopPropagation(); setImageId(null); setPreviewUrl(null); }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  {isProcessing ? (
                    <p className="text-sm">Processing...</p>
                  ) : (
                    <>
                      <ImageIcon className="h-8 w-8" />
                      <p className="text-sm">Upload a past outfit photo</p>
                    </>
                  )}
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* Rating */}
          <div>
            <Label className="mb-2 block">How did you feel in this outfit?</Label>
            <div className="flex gap-2">
              {RATINGS.map(({ value, label, icon: Icon }) => (
                <Button
                  key={value}
                  variant={rating === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRating(value)}
                  className="flex-1 gap-1.5"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Map to Closet Items */}
          {data.closet.length > 0 && (
            <div>
              <Label className="mb-2 block">Link to closet items (optional)</Label>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {data.closet.map((item) => (
                  <Badge
                    key={item.id}
                    variant={mappedItemIds.includes(item.id) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleMappedItem(item.id)}
                  >
                    {item.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <Label htmlFor="outfit-notes" className="mb-2 block">Notes (optional)</Label>
            <Textarea
              id="outfit-notes"
              placeholder="Where did you wear this? What worked?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <Button onClick={handleSave} disabled={!imageId} className="w-full">
            Save Outfit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
