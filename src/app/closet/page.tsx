"use client";

import { useState, useMemo } from "react";
import { Shirt, Search, Pencil, Trash2, ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useStore } from "@/lib/store";
import { AddItemDialog } from "@/components/add-item-dialog";
import { colorNameToHex } from "@/lib/color-utils";
import type { Category, Occasion, Season, ClothingItem } from "@/lib/types";

const CATEGORY_OPTIONS: { value: Category | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "top", label: "Tops" },
  { value: "bottom", label: "Bottoms" },
  { value: "dress", label: "Dresses" },
  { value: "outerwear", label: "Outerwear" },
  { value: "shoes", label: "Shoes" },
  { value: "accessory", label: "Accessories" },
  { value: "bag", label: "Bags" },
  { value: "activewear", label: "Activewear" },
  { value: "swimwear", label: "Swimwear" },
  { value: "other", label: "Other" },
];

export default function ClosetPage() {
  const { data, deleteClothingItem } = useStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);

  const filtered = useMemo(() => {
    return data.closet.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesColor = item.colors.some((c) => c.toLowerCase().includes(q));
        const matchesCategory = item.category.toLowerCase().includes(q);
        if (!matchesName && !matchesColor && !matchesCategory) return false;
      }
      return true;
    });
  }, [data.closet, search, categoryFilter]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Shirt className="h-6 w-6" />
          <h1 className="text-2xl font-bold">My Closet</h1>
          <Badge variant="secondary" className="ml-2">
            {data.closet.length} items
          </Badge>
        </div>
        <AddItemDialog />
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name, color, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Category Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORY_OPTIONS.map(({ value, label }) => (
          <Badge
            key={value}
            variant={categoryFilter === value ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setCategoryFilter(value)}
          >
            {label}
          </Badge>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Shirt className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <p className="text-lg font-medium text-muted-foreground">
            {data.closet.length === 0
              ? "Your closet is empty"
              : "No items match your filters"}
          </p>
          <p className="text-sm text-muted-foreground">
            {data.closet.length === 0
              ? 'Click "Add Item" to start building your digital closet.'
              : "Try adjusting your search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="group relative overflow-hidden p-0"
            >
              {/* Image */}
              <div className="relative aspect-square bg-muted">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                  </div>
                )}
                {/* Actions overlay */}
                <div className="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-2 opacity-0 transition-all group-hover:bg-black/20 group-hover:opacity-100">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setEditingItem(item)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => deleteClothingItem(item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              {/* Info */}
              <div className="p-2.5">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs capitalize text-muted-foreground">
                  {item.category}
                </p>
                {item.colors.length > 0 && (
                  <div className="mt-1.5 flex gap-1">
                    {item.colors.slice(0, 4).map((color) => (
                      <span
                        key={color}
                        className="h-3 w-3 rounded-full border"
                        style={{ backgroundColor: colorNameToHex(color) }}
                        title={color}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit dialog */}
      {editingItem && (
        <AddItemDialog
          editItem={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </div>
  );
}
