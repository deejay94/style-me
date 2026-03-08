"use client";

import { useState, useRef } from "react";
import { Upload, Plus, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import { extractColors, fileToDataUrl, colorNameToHex } from "@/lib/color-utils";
import { saveImage, deleteImage } from "@/lib/image-db";
import { useImageUrl } from "@/components/db-image";
import type { Category, Occasion, Season, ClothingItem } from "@/lib/types";

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "dress", label: "Dress" },
  { value: "outerwear", label: "Outerwear" },
  { value: "shoes", label: "Shoes" },
  { value: "accessory", label: "Accessory" },
  { value: "bag", label: "Bag" },
  { value: "activewear", label: "Activewear" },
  { value: "swimwear", label: "Swimwear" },
  { value: "other", label: "Other" },
];

const OCCASIONS: { value: Occasion; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "casual", label: "Casual" },
  { value: "date-night", label: "Date Night" },
  { value: "formal", label: "Formal" },
  { value: "weekend", label: "Weekend" },
  { value: "other", label: "Other" },
];

const SEASONS: { value: Season; label: string }[] = [
  { value: "spring", label: "Spring" },
  { value: "summer", label: "Summer" },
  { value: "fall", label: "Fall" },
  { value: "winter", label: "Winter" },
  { value: "all-season", label: "All Season" },
];

const ALL_COLORS = [
  "Black", "White", "Gray", "Silver", "Red", "Maroon", "Orange", "Yellow",
  "Olive", "Green", "Lime", "Teal", "Cyan", "Navy", "Blue", "Purple",
  "Magenta", "Pink", "Brown", "Beige", "Gold", "Indigo", "Khaki",
  "Lavender", "Mint", "Coral", "Salmon", "Tan", "Ivory", "Chocolate",
];

interface AddItemDialogProps {
  editItem?: ClothingItem;
  onClose?: () => void;
}

export function AddItemDialog({ editItem, onClose }: AddItemDialogProps) {
  const { addClothingItem, updateClothingItem } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(!!editItem);

  const [name, setName] = useState(editItem?.name ?? "");
  const [category, setCategory] = useState<Category>(editItem?.category ?? "top");
  const [colors, setColors] = useState<string[]>(editItem?.colors ?? []);
  const [occasions, setOccasions] = useState<Occasion[]>(editItem?.occasions ?? []);
  const [season, setSeason] = useState<Season>(editItem?.season ?? "all-season");
  // imageId is the IndexedDB key; previewUrl is a temporary data URL for display before save
  const [imageId, setImageId] = useState<string | null>(editItem?.imageUrl ?? null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const existingUrl = useImageUrl(imageId);
  const displayUrl = previewUrl ?? existingUrl;
  const [isProcessing, setIsProcessing] = useState(false);

  const resetForm = () => {
    setName("");
    setCategory("top");
    setColors([]);
    setOccasions([]);
    setSeason("all-season");
    setImageId(null);
    setPreviewUrl(null);
    setIsProcessing(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const [dataUrl, detectedColors] = await Promise.all([
        fileToDataUrl(file),
        extractColors(file),
      ]);
      // Store in IndexedDB immediately and keep ID
      const id = crypto.randomUUID();
      await saveImage(id, dataUrl);
      setImageId(id);
      setPreviewUrl(dataUrl);
      setColors(detectedColors);
    } catch {
      // ignore
    }
    setIsProcessing(false);
  };

  const toggleColor = (color: string) => {
    setColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const toggleOccasion = (occ: Occasion) => {
    setOccasions((prev) =>
      prev.includes(occ) ? prev.filter((o) => o !== occ) : [...prev, occ]
    );
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (editItem) {
      // If image changed, clean up old one
      if (editItem.imageUrl && editItem.imageUrl !== imageId) {
        deleteImage(editItem.imageUrl).catch(() => {});
      }
      updateClothingItem(editItem.id, {
        name: name.trim(),
        category,
        colors,
        occasions,
        season,
        imageUrl: imageId,
      });
      onClose?.();
    } else {
      const item: ClothingItem = {
        id: crypto.randomUUID(),
        name: name.trim(),
        category,
        colors,
        occasions,
        season,
        imageUrl: imageId,
        wearCount: 0,
        createdAt: new Date().toISOString(),
      };
      addClothingItem(item);
      resetForm();
      setOpen(false);
    }
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) {
      if (editItem) {
        onClose?.();
      } else {
        resetForm();
      }
    }
    setOpen(v);
  };

  const formContent = (
    <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
      {/* Image Upload */}
      <div>
        <Label className="mb-2 block">Photo</Label>
        <div
          className="relative flex h-40 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-colors hover:border-muted-foreground/50"
          onClick={() => fileInputRef.current?.click()}
        >
          {displayUrl ? (
            <>
              <img
                src={displayUrl}
                alt="Preview"
                className="h-full w-full rounded-lg object-contain"
              />
              <button
                className="absolute top-2 right-2 rounded-full bg-background/80 p-1"
                onClick={(e) => {
                  e.stopPropagation();
                  if (imageId) deleteImage(imageId).catch(() => {});
                  setImageId(null);
                  setPreviewUrl(null);
                }}
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              {isProcessing ? (
                <p className="text-sm">Processing image...</p>
              ) : (
                <>
                  <ImageIcon className="h-8 w-8" />
                  <p className="text-sm">Click to upload a photo</p>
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

      {/* Name */}
      <div>
        <Label htmlFor="item-name" className="mb-2 block">Name</Label>
        <Input
          id="item-name"
          placeholder="e.g. Blue Oxford Shirt"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      {/* Category */}
      <div>
        <Label className="mb-2 block">Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(({ value, label }) => (
            <Badge
              key={value}
              variant={category === value ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCategory(value)}
            >
              {label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <Label className="mb-2 block">Colors</Label>
        <div className="flex flex-wrap gap-2">
          {ALL_COLORS.map((color) => (
            <Badge
              key={color}
              variant={colors.includes(color) ? "default" : "outline"}
              className="cursor-pointer gap-1.5"
              onClick={() => toggleColor(color)}
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border"
                style={{ backgroundColor: colorNameToHex(color) }}
              />
              {color}
            </Badge>
          ))}
        </div>
      </div>

      {/* Occasions */}
      <div>
        <Label className="mb-2 block">Occasions</Label>
        <div className="flex flex-wrap gap-2">
          {OCCASIONS.map(({ value, label }) => (
            <Badge
              key={value}
              variant={occasions.includes(value) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleOccasion(value)}
            >
              {label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Season */}
      <div>
        <Label className="mb-2 block">Season</Label>
        <div className="flex flex-wrap gap-2">
          {SEASONS.map(({ value, label }) => (
            <Badge
              key={value}
              variant={season === value ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setSeason(value)}
            >
              {label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Save button */}
      <Button onClick={handleSave} disabled={!name.trim()} className="w-full">
        {editItem ? "Save Changes" : "Add to Closet"}
      </Button>
    </div>
  );

  if (editItem) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-md">
          <DialogTitle>Edit Item</DialogTitle>
          <DialogDescription className="sr-only">Edit clothing item details</DialogDescription>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button />}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Item
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle>Add Clothing Item</DialogTitle>
        <DialogDescription className="sr-only">Add a new item to your closet</DialogDescription>
        {formContent}
      </DialogContent>
    </Dialog>
  );
}
