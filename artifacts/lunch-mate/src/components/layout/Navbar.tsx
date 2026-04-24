import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { UtensilsCrossed } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="bg-primary/10 p-2 rounded-xl text-primary">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">Lunch Mate</span>
        </Link>
        <div className="flex items-center gap-4">
          {location !== "/create" && (
            <Link href="/create">
              <Button className="rounded-full px-6 font-medium shadow-sm hover:shadow transition-all" size="sm">
                Host a Lunch
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
