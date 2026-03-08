"use client";

import { useState, useRef } from "react";
import { Plus, X, ImageIcon } from "lucide-react";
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
import { fileToDataUrl, extractColors, colorNameToHex } from "@/lib/color-utils";
import { saveImage } from "@/lib/image-db";
import type { Vibe, InspoImage } from "@/lib/types";

const VIBES: { value: Vibe; label: string }[] = [
  { value: "minimalist", label: "Minimalist" },
  { value: "streetwear", label: "Streetwear" },
  { value: "classic", label: "Classic" },
  { value: "bohemian", label: "Bohemian" },
  { value: "edgy", label: "Edgy" },
  { value: "romantic", label: "Romantic" },
  { value: "sporty", label: "Sporty" },
  { value: "preppy", label: "Preppy" },
  { value: "glamorous", label: "Glamorous" },
  { value: "vintage", label: "Vintage" },
  { value: "artsy", label: "Artsy" },
  { value: "coastal", label: "Coastal" },
  { value: "other", label: "Other" },
];

export function AddInspoDialog() {
  const { addInspoImage } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const [imageId, setImageId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [vibes, setVibes] = useState<Vibe[]>([]);
  const [palette, setPalette] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const resetForm = () => {
    setImageId(null);
    setPreviewUrl(null);
    setVibes([]);
    setPalette([]);
    setNotes("");
    setIsProcessing(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const [dataUrl, detectedColors] = await Promise.all([
        fileToDataUrl(file),
        extractColors(file, 5),
      ]);
      const id = crypto.randomUUID();
      await saveImage(id, dataUrl);
      setImageId(id);
      setPreviewUrl(dataUrl);
      setPalette(detectedColors);
    } catch {
      // ignore
    }
    setIsProcessing(false);
  };

  const toggleVibe = (v: Vibe) => {
    setVibes((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );
  };

  const handleSave = () => {
    if (!imageId) return;

    const inspo: InspoImage = {
      id: crypto.randomUUID(),
      imageUrl: imageId,
      vibes,
      palette,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    addInspoImage(inspo);
    resetForm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetForm(); setOpen(v); }}>
      <DialogTrigger render={<Button />}>
        <Plus className="mr-2 h-4 w-4" />
        Add Inspo
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogTitle>Add Inspiration Image</DialogTitle>
        <DialogDescription className="sr-only">
          Upload an inspiration image and tag its style
        </DialogDescription>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Image Upload */}
          <div>
            <Label className="mb-2 block">Image</Label>
            <div
              className="relative flex h-48 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-colors hover:border-muted-foreground/50"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Inspo preview"
                    className="h-full w-full rounded-lg object-contain"
                  />
                  <button
                    className="absolute top-2 right-2 rounded-full bg-background/80 p-1"
                    onClick={(e) => { e.stopPropagation(); setImageId(null); setPreviewUrl(null); setPalette([]); }}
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
                      <p className="text-sm">Upload an inspo image</p>
                      <p className="text-xs">Screenshots, saved photos, Pinterest exports</p>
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

          {/* Detected Palette */}
          {palette.length > 0 && (
            <div>
              <Label className="mb-2 block">Detected Palette</Label>
              <div className="flex gap-2">
                {palette.map((color) => (
                  <div key={color} className="flex flex-col items-center gap-1">
                    <span
                      className="h-8 w-8 rounded-full border"
                      style={{ backgroundColor: colorNameToHex(color) }}
                    />
                    <span className="text-[10px] text-muted-foreground">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vibe / Aesthetic Tags */}
          <div>
            <Label className="mb-2 block">Vibe / Aesthetic</Label>
            <div className="flex flex-wrap gap-2">
              {VIBES.map(({ value, label }) => (
                <Badge
                  key={value}
                  variant={vibes.includes(value) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleVibe(value)}
                >
                  {label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="inspo-notes" className="mb-2 block">Notes (optional)</Label>
            <Textarea
              id="inspo-notes"
              placeholder="What do you love about this look?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <Button onClick={handleSave} disabled={!imageId} className="w-full">
            Save to Style Board
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
