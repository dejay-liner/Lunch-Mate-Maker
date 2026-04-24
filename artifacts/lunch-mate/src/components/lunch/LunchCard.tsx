import { Link } from "wouter";
import { format } from "date-fns";
import { Users, MapPin, Clock, ChefHat } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lunch } from "@workspace/api-client-react";

interface LunchCardProps {
  lunch: Lunch;
}

export function LunchCard({ lunch }: LunchCardProps) {
  const date = new Date(lunch.scheduledAt);
  const isFull = lunch.participantCount >= lunch.maxParticipants;

  return (
    <Card className="group overflow-hidden flex flex-col hover-elevate transition-all duration-300 border-border/50 hover:border-primary/30">
      <CardHeader className="p-5 pb-4 gap-4 flex-row items-start justify-between space-y-0">
        <div className="space-y-1.5">
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-transparent font-medium rounded-md mb-2">
            {lunch.cuisine}
          </Badge>
          <h3 className="font-semibold text-xl leading-tight line-clamp-1 group-hover:text-primary transition-colors">
            {lunch.title}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            <span className="font-medium text-foreground">{lunch.hostName}</span>
            <span>is hosting at</span>
            <span className="font-medium text-foreground truncate">{lunch.restaurant}</span>
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-5 pt-0 flex-grow space-y-3">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Clock className="w-4 h-4 shrink-0 text-primary/70" />
          <span>{format(date, "EEEE, MMM d • h:mm a")}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 shrink-0 text-primary/70" />
          <span className="truncate">{lunch.city}</span>
        </div>
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Users className="w-4 h-4 shrink-0 text-primary/70" />
          <span>
            {lunch.participantCount} / {lunch.maxParticipants} joining
          </span>
        </div>
      </CardContent>
      <CardFooter className="p-5 pt-0 mt-auto">
        <Link href={`/lunches/${lunch.id}`} className="w-full">
          <Button 
            variant={isFull ? "secondary" : "default"} 
            className="w-full rounded-xl font-medium shadow-none" 
            disabled={isFull}
          >
            {isFull ? "Lunch Full" : "View Details"}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
