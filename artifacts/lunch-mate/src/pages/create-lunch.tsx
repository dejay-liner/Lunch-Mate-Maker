import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Clock, MapPin, Utensils, Users, ArrowLeft } from "lucide-react";

import { useCreateLunch, getListLunchesQueryKey, getGetLunchStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  hostName: z.string().min(1, "Name is required"),
  title: z.string().min(1, "Title is required"),
  restaurant: z.string().min(1, "Restaurant is required"),
  cuisine: z.string().min(1, "Cuisine is required"),
  city: z.string().min(1, "City is required"),
  address: z.string().min(1, "Address is required"),
  date: z.date({
    required_error: "Date is required",
  }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Valid time required (HH:MM)"),
  maxParticipants: z.coerce.number().min(2, "At least 2 people").max(20, "Maximum 20 people"),
  notes: z.string().optional(),
});

export default function CreateLunch() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hostName: "",
      title: "",
      restaurant: "",
      cuisine: "",
      city: "",
      address: "",
      time: "12:00",
      maxParticipants: 4,
      notes: "",
    },
  });

  const createLunch = useCreateLunch();

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Combine date and time into an ISO string
    const [hours, minutes] = values.time.split(":");
    const scheduledAt = new Date(values.date);
    scheduledAt.setHours(parseInt(hours, 10));
    scheduledAt.setMinutes(parseInt(minutes, 10));
    scheduledAt.setSeconds(0);

    createLunch.mutate(
      {
        data: {
          hostName: values.hostName,
          title: values.title,
          restaurant: values.restaurant,
          cuisine: values.cuisine,
          city: values.city,
          address: values.address,
          scheduledAt: scheduledAt.toISOString(),
          maxParticipants: values.maxParticipants,
          notes: values.notes || null,
        },
      },
      {
        onSuccess: (newLunch) => {
          queryClient.invalidateQueries({ queryKey: getListLunchesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetLunchStatsQueryKey() });
          toast({
            title: "Lunch created!",
            description: "Your invitation is now live.",
          });
          setLocation(`/lunches/${newLunch.id}`);
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: "Failed to create lunch.",
          });
        },
      }
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background/50">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Button 
          variant="ghost" 
          className="mb-6 -ml-4 text-muted-foreground hover:text-foreground"
          onClick={() => setLocation("/")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lunches
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">
            Host a Lunch
          </h1>
          <p className="text-lg text-muted-foreground">
            Pick a spot, set a time, and invite others to join you.
          </p>
        </div>

        <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-6 md:p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Personal Info */}
                <div className="space-y-4">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">About You</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="hostName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Alex" className="bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vibe / Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Sushi run!" className="bg-background" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Location Info */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">The Spot</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="restaurant"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Restaurant Name</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input className="pl-9 bg-background" placeholder="Where to?" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="cuisine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cuisine</FormLabel>
                          <FormControl>
                            <Input className="bg-background" placeholder="e.g. Japanese, Mexican" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input className="bg-background" placeholder="e.g. San Francisco" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input className="pl-9 bg-background" placeholder="Full address" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Date & Time */}
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-4">When & Who</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Date</FormLabel>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full bg-background pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value ? (
                                    format(field.value, "PPP")
                                  ) : (
                                    <span>Pick a date</span>
                                  )}
                                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                  date < new Date(new Date().setHours(0, 0, 0, 0))
                                }
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input type="time" className="pl-9 bg-background" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="maxParticipants"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Group Size</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input type="number" min={2} max={20} className="pl-9 bg-background" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border/50">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g. Meet in the lobby at 11:55, bringing my dog." 
                            className="resize-none bg-background min-h-[100px]" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full rounded-xl h-12 text-base font-semibold"
                  disabled={createLunch.isPending}
                >
                  {createLunch.isPending ? "Creating..." : "Create Lunch"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
