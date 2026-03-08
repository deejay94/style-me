"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  Trash2,
  ImageIcon,
  Info,
  Pencil,
  Check,
  X,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import { colorNameToHex } from "@/lib/color-utils";
import type { Occasion } from "@/lib/types";

const OCCASION_FILTER: { value: Occasion | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "work", label: "Work" },
  { value: "casual", label: "Casual" },
  { value: "date-night", label: "Date Night" },
  { value: "formal", label: "Formal" },
  { value: "weekend", label: "Weekend" },
  { value: "other", label: "Other" },
];

export default function SavedOutfitsPage() {
  const { data, deleteSavedOutfit, updateSavedOutfit } = useStore();
  const [filter, setFilter] = useState<Occasion | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");

  const filtered = useMemo(() => {
    if (filter === "all") return data.savedOutfits;
    return data.savedOutfits.filter((o) => o.occasion === filter);
  }, [data.savedOutfits, filter]);

  const startEditNote = (id: string, currentNote: string) => {
    setEditingNoteId(id);
    setNoteText(currentNote);
  };

  const saveNote = (id: string) => {
    updateSavedOutfit(id, { note: noteText.trim() });
    setEditingNoteId(null);
    setNoteText("");
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <BookmarkCheck className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Saved Outfits</h1>
        <Badge variant="secondary" className="ml-2">
          {data.savedOutfits.length}
        </Badge>
      </div>

      {data.savedOutfits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookmarkCheck className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium text-muted-foreground">
            No saved outfits yet
          </p>
          <p className="mb-4 text-sm text-muted-foreground">
            Generate outfits and save the ones you love.
          </p>
          <Link href="/get-dressed">
            <Button>
              <Wand2 className="mr-2 h-4 w-4" />
              Get Dressed
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Filter */}
          <div className="mb-6 flex flex-wrap gap-2">
            {OCCASION_FILTER.map(({ value, label }) => (
              <Badge
                key={value}
                variant={filter === value ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setFilter(value)}
              >
                {label}
              </Badge>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              No outfits match this filter.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((outfit) => (
                <Card key={outfit.id} className="overflow-hidden p-0">
                  {/* Item thumbnails grid */}
                  <div className="grid grid-cols-3 gap-0.5 bg-muted">
                    {outfit.items.slice(0, 6).map((item, i) => (
                      <div
                        key={`${item.id}-${i}`}
                        className="relative aspect-square"
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-muted">
                            <ImageIcon className="h-6 w-6 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="secondary" className="capitalize">
                          {outfit.occasion}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {new Date(outfit.savedAt).toLocaleDateString()}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => deleteSavedOutfit(outfit.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Items list */}
                    <div className="mb-2 flex flex-wrap gap-1">
                      {outfit.items.map((item, i) => (
                        <span
                          key={`${item.id}-${i}`}
                          className="text-xs text-muted-foreground"
                        >
                          {item.name}{i < outfit.items.length - 1 ? " · " : ""}
                        </span>
                      ))}
                    </div>

                    {/* Color palette */}
                    <div className="mb-3 flex gap-1">
                      {[...new Set(outfit.items.flatMap((i) => i.colors))]
                        .slice(0, 6)
                        .map((c) => (
                          <span
                            key={c}
                            className="h-3 w-3 rounded-full border"
                            style={{ backgroundColor: colorNameToHex(c) }}
                            title={c}
                          />
                        ))}
                    </div>

                    {/* Note */}
                    {editingNoteId === outfit.id ? (
                      <div className="flex gap-1">
                        <Textarea
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          rows={2}
                          className="text-xs"
                          placeholder="Add a note..."
                          autoFocus
                        />
                        <div className="flex flex-col gap-1">
                          <Button
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => saveNote(outfit.id)}
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            onClick={() => setEditingNoteId(null)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="group/note flex cursor-pointer items-start gap-1 rounded p-1 -m-1 hover:bg-accent"
                        onClick={() => startEditNote(outfit.id, outfit.note)}
                      >
                        {outfit.note ? (
                          <p className="text-xs text-muted-foreground">
                            {outfit.note}
                          </p>
                        ) : (
                          <p className="text-xs italic text-muted-foreground/50">
                            Add a note...
                          </p>
                        )}
                        <Pencil className="mt-0.5 h-2.5 w-2.5 flex-shrink-0 text-muted-foreground/50 opacity-0 group-hover/note:opacity-100" />
                      </div>
                    )}

                    {/* Reasoning toggle */}
                    <button
                      className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                      onClick={() =>
                        setExpandedId(
                          expandedId === outfit.id ? null : outfit.id
                        )
                      }
                    >
                      <Info className="h-3 w-3" />
                      {expandedId === outfit.id
                        ? "Hide reasoning"
                        : "Why this outfit?"}
                    </button>
                    {expandedId === outfit.id && (
                      <p className="mt-2 rounded bg-muted/50 p-2 text-xs leading-relaxed text-muted-foreground">
                        {outfit.reasoning}
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
