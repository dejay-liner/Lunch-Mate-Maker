import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { format } from "date-fns";
import { ArrowLeft, Clock, MapPin, Users, ChefHat, Trash2, Utensils, Info } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";

import { 
  useGetLunch, 
  useJoinLunch, 
  useLeaveLunch, 
  useDeleteLunch,
  getGetLunchQueryKey,
  getListLunchesQueryKey,
  getGetLunchStatsQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const joinSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export default function LunchDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [joinOpen, setJoinOpen] = useState(false);

  const { data: lunch, isLoading } = useGetLunch(id, {
    query: {
      enabled: !!id,
      queryKey: getGetLunchQueryKey(id),
    }
  });

  const joinLunch = useJoinLunch();
  const leaveLunch = useLeaveLunch();
  const deleteLunch = useDeleteLunch();

  const joinForm = useForm<z.infer<typeof joinSchema>>({
    resolver: zodResolver(joinSchema),
    defaultValues: {
      name: "",
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-background/50">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-10 w-1/3 mb-8" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <Skeleton className="h-[300px] w-full rounded-2xl" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-[200px] w-full rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!lunch) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-background/50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">Lunch Not Found</h1>
            <Button onClick={() => setLocation("/")} variant="outline">Return Home</Button>
          </div>
        </main>
      </div>
    );
  }

  const isFull = lunch.participantCount >= lunch.maxParticipants;
  const date = new Date(lunch.scheduledAt);

  const onJoinSubmit = (values: z.infer<typeof joinSchema>) => {
    joinLunch.mutate(
      { id, data: { name: values.name } },
      {
        onSuccess: () => {
          setJoinOpen(false);
          joinForm.reset();
          queryClient.invalidateQueries({ queryKey: getGetLunchQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListLunchesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLunchStatsQueryKey() });
          toast({ title: "You're in!", description: "See you at lunch." });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to join lunch." });
        }
      }
    );
  };

  const handleLeave = (participantId: number) => {
    leaveLunch.mutate(
      { id, participantId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetLunchQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListLunchesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLunchStatsQueryKey() });
          toast({ title: "Left lunch", description: "Your spot has been freed up." });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to leave lunch." });
        }
      }
    );
  };

  const handleDelete = () => {
    if (!confirm("Are you sure you want to cancel this lunch?")) return;
    
    deleteLunch.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLunchesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLunchStatsQueryKey() });
          toast({ title: "Lunch canceled" });
          setLocation("/");
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to cancel lunch." });
        }
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background/50">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 max-w-5xl animate-in fade-in duration-500">
        <Button 
          variant="ghost" 
          className="mb-8 -ml-4 text-muted-foreground hover:text-foreground"
          onClick={() => setLocation("/")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lunches
        </Button>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-transparent text-sm px-3 py-1">
                  {lunch.cuisine}
                </Badge>
                {isFull && (
                  <Badge variant="secondary" className="bg-muted text-muted-foreground">
                    Full
                  </Badge>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
                {lunch.title}
              </h1>
              <p className="text-xl text-muted-foreground flex items-center gap-2">
                Hosted by <span className="font-semibold text-foreground">{lunch.hostName}</span>
              </p>
            </div>

            <Card className="border-border/50 shadow-sm overflow-hidden bg-card/50 backdrop-blur">
              <CardContent className="p-0">
                <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x border-b border-border/50">
                  <div className="p-6 flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-xl">
                      <Clock className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">When</h3>
                      <p className="text-muted-foreground">{format(date, "EEEE, MMMM d")}</p>
                      <p className="text-muted-foreground">{format(date, "h:mm a")}</p>
                    </div>
                  </div>
                  <div className="p-6 flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-xl">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Where</h3>
                      <p className="font-medium text-foreground">{lunch.restaurant}</p>
                      <p className="text-muted-foreground">{lunch.address}</p>
                      <p className="text-muted-foreground">{lunch.city}</p>
                    </div>
                  </div>
                </div>
                
                {lunch.notes && (
                  <div className="p-6 flex items-start gap-4 bg-muted/30">
                    <div className="bg-background border border-border p-3 rounded-xl">
                      <Info className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Host Notes</h3>
                      <p className="text-muted-foreground whitespace-pre-wrap">{lunch.notes}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="pt-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  Who's joining
                </h2>
                <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
                  {lunch.participantCount} / {lunch.maxParticipants}
                </span>
              </div>

              {lunch.participants.length === 0 ? (
                <div className="bg-card border border-border/50 border-dashed rounded-2xl p-8 text-center">
                  <Utensils className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground text-lg mb-4">Nobody has joined yet.</p>
                  {!isFull && (
                    <Button onClick={() => setJoinOpen(true)} className="rounded-xl px-6">
                      Be the first to join
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {lunch.participants.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/50 shadow-sm hover-elevate transition-all">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10 border border-primary/20">
                          <AvatarFallback className="bg-primary/10 text-primary font-medium">
                            {p.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-foreground">{p.name}</p>
                          <p className="text-xs text-muted-foreground">Joined {format(new Date(p.joinedAt), "MMM d")}</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleLeave(p.id)}
                        disabled={leaveLunch.isPending}
                      >
                        Leave
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="border-border/50 shadow-sm sticky top-24">
              <CardContent className="p-6">
                <div className="space-y-6">
                  <Button 
                    className="w-full rounded-xl h-12 text-base font-semibold shadow-sm"
                    size="lg"
                    disabled={isFull}
                    onClick={() => setJoinOpen(true)}
                  >
                    {isFull ? "Lunch Full" : "Join Lunch"}
                  </Button>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Host Actions</p>
                    <Button 
                      variant="ghost" 
                      className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive justify-start"
                      onClick={handleDelete}
                      disabled={deleteLunch.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Cancel Lunch
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Join the run</DialogTitle>
            <DialogDescription className="text-base">
              Grab a spot for {lunch.title}.
            </DialogDescription>
          </DialogHeader>
          <Form {...joinForm}>
            <form onSubmit={joinForm.handleSubmit(onJoinSubmit)} className="space-y-6 py-4">
              <FormField
                control={joinForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name</FormLabel>
                    <FormControl>
                      <Input placeholder="What should we call you?" className="h-12 bg-background" autoFocus {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setJoinOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={joinLunch.isPending} className="rounded-xl px-6">
                  {joinLunch.isPending ? "Joining..." : "Confirm Spot"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
