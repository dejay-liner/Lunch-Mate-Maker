import { Users, Utensils, CalendarDays, TrendingUp } from "lucide-react";
import { LunchStats } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsOverviewProps {
  stats?: LunchStats;
  isLoading: boolean;
}

export function StatsOverview({ stats, isLoading }: StatsOverviewProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/50 shadow-sm">
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-4" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const topCuisine = stats.popularCuisines.length > 0 
    ? stats.popularCuisines[0] 
    : null;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-10">
      <Card className="border-border/50 bg-card shadow-sm hover-elevate transition-all">
        <CardContent className="p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Upcoming Lunches</span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-foreground">
            {stats.upcomingCount}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card shadow-sm hover-elevate transition-all">
        <CardContent className="p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Active Foodies</span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-foreground">
            {stats.totalParticipants}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card shadow-sm hover-elevate transition-all">
        <CardContent className="p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Open Seats</span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-foreground">
            {stats.openSeats}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card shadow-sm hover-elevate transition-all">
        <CardContent className="p-6 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Utensils className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Top Craving</span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-foreground capitalize truncate">
            {topCuisine ? topCuisine.cuisine : "None yet"}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
