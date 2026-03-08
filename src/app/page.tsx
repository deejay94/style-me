import Link from "next/link";
import { Sparkles, Shirt, Wand2, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const features = [
  {
    icon: Shirt,
    title: "Build Your Closet",
    description: "Upload photos or manually add items. AI auto-tags category, color, and season.",
    href: "/closet",
  },
  {
    icon: Sparkles,
    title: "Train Your Style",
    description: "Upload inspo images and past outfits to teach the AI your unique aesthetic.",
    href: "/style-board",
  },
  {
    icon: Wand2,
    title: "Get Dressed",
    description: "AI generates outfits from your closet based on occasion, weather, and color theory.",
    href: "/get-dressed",
  },
  {
    icon: BookmarkCheck,
    title: "Save Favorites",
    description: "Save and organize your best outfits for quick access any day.",
    href: "/saved",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 md:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Style AI
          </h1>
        </div>
        <p className="mb-2 text-lg text-muted-foreground">
          Your personal AI stylist — knows your wardrobe better than you do.
        </p>
        <p className="mb-10 text-muted-foreground">
          Build your digital closet, upload your inspo, and get outfit suggestions every morning.
        </p>
        <Link href="/get-dressed">
          <Button size="lg" className="mb-16 text-base px-8 py-6">
            <Wand2 className="mr-2 h-5 w-5" />
            Get Dressed
          </Button>
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, description, href }) => (
          <Link key={href} href={href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
