"use client";

import { BookmarkCheck } from "lucide-react";

export default function SavedOutfitsPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <BookmarkCheck className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Saved Outfits</h1>
      </div>
      <p className="text-muted-foreground">
        No saved outfits yet. Generate and save outfits from the Get Dressed page.
      </p>
    </div>
  );
}
