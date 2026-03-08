"use client";

import { Shirt } from "lucide-react";

export default function ClosetPage() {
  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-2">
        <Shirt className="h-6 w-6" />
        <h1 className="text-2xl font-bold">My Closet</h1>
      </div>
      <p className="text-muted-foreground">
        Your digital closet is empty. Start adding items!
      </p>
    </div>
  );
}
