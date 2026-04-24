import { useState, useMemo } from "react";
import { Search, MapPin, UtensilsCrossed } from "lucide-react";
import { useListLunches, useGetLunchStats, getListLunchesQueryKey, getGetLunchStatsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { LunchCard } from "@/components/lunch/LunchCard";
import { StatsOverview } from "@/components/lunch/StatsOverview";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty } from "@/components/ui/empty";

export default function Home() {
  const [cityFilter, setCityFilter] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("");

  const params = useMemo(() => {
    const p: Record<string, string> = {};
    if (cityFilter.trim()) p.city = cityFilter.trim();
    if (cuisineFilter.trim()) p.cuisine = cuisineFilter.trim();
    return p;
  }, [cityFilter, cuisineFilter]);

  const { data: stats, isLoading: statsLoading } = useGetLunchStats({
    query: {
      queryKey: getGetLunchStatsQueryKey()
    }
  });

  const { data: lunches, isLoading: lunchesLoading } = useListLunches(params, {
    query: {
      queryKey: getListLunchesQueryKey(params)
    }
  });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background/50">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="mb-12 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
            Never eat lunch alone.
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Find coworkers grabbing food nearby, discover new spots, or host your own lunch run. Great conversations start over good food.
          </p>
        </div>

        <StatsOverview stats={stats} isLoading={statsLoading} />

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground mr-auto">
            Upcoming Lunches
          </h2>
          
          <div className="flex w-full md:w-auto gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Filter by cuisine..." 
                className="pl-9 bg-card border-border/50 focus-visible:ring-primary/20 rounded-xl"
                value={cuisineFilter}
                onChange={(e) => setCuisineFilter(e.target.value)}
              />
            </div>
            <div className="relative w-full md:w-64">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Filter by city..." 
                className="pl-9 bg-card border-border/50 focus-visible:ring-primary/20 rounded-xl"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        {lunchesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[280px] bg-card rounded-xl border border-border/50" />
            ))}
          </div>
        ) : !lunches || lunches.length === 0 ? (
          <div className="py-16">
            <Empty
              icon={UtensilsCrossed}
              title="No lunches found"
              description="Looks like nobody's grabbing food matching those filters. Why not host your own?"
              action={{
                label: "Host a Lunch",
                href: "/create"
              }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {lunches.map((lunch) => (
              <LunchCard key={lunch.id} lunch={lunch} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
