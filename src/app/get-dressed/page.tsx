"use client";

import { Wand2 } from "lucide-react";

export default function GetDressedPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Wand2 className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Get Dressed</h1>
      </div>
      <p className="text-muted-foreground">
        AI-powered outfit generation coming soon. Add items to your closet first!
      </p>
    </div>
  );
}
