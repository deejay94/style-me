"use client";

import { Sparkles } from "lucide-react";

export default function StyleBoardPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Sparkles className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Style Board</h1>
      </div>
      <p className="text-muted-foreground">
        Upload inspo images and past outfits to train your style profile.
      </p>
    </div>
  );
}
