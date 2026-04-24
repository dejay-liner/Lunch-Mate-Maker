import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";

export const lunchesTable = pgTable("lunches", {
  id: serial("id").primaryKey(),
  hostName: text("host_name").notNull(),
  title: text("title").notNull(),
  restaurant: text("restaurant").notNull(),
  cuisine: text("cuisine").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
  maxParticipants: integer("max_participants").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const participantsTable = pgTable("participants", {
  id: serial("id").primaryKey(),
  lunchId: integer("lunch_id")
    .notNull()
    .references(() => lunchesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  joinedAt: timestamp("joined_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Lunch = typeof lunchesTable.$inferSelect;
export type Participant = typeof participantsTable.$inferSelect;
