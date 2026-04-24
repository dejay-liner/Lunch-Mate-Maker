import { Router, type IRouter } from "express";
import { eq, asc, gte, sql, and, desc } from "drizzle-orm";
import { db, lunchesTable, participantsTable } from "@workspace/db";
import {
  ListLunchesQueryParams,
  ListLunchesResponse,
  CreateLunchBody,
  GetLunchParams,
  GetLunchResponse,
  DeleteLunchParams,
  JoinLunchParams,
  JoinLunchBody,
  LeaveLunchParams,
  GetLunchStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/lunches/stats", async (req, res): Promise<void> => {
  const now = new Date();

  const upcoming = await db
    .select({
      id: lunchesTable.id,
      hostName: lunchesTable.hostName,
      title: lunchesTable.title,
      restaurant: lunchesTable.restaurant,
      cuisine: lunchesTable.cuisine,
      city: lunchesTable.city,
      address: lunchesTable.address,
      scheduledAt: lunchesTable.scheduledAt,
      maxParticipants: lunchesTable.maxParticipants,
      notes: lunchesTable.notes,
      createdAt: lunchesTable.createdAt,
      participantCount: sql<number>`COALESCE(COUNT(${participantsTable.id})::int, 0)`,
    })
    .from(lunchesTable)
    .leftJoin(participantsTable, eq(participantsTable.lunchId, lunchesTable.id))
    .where(gte(lunchesTable.scheduledAt, now))
    .groupBy(lunchesTable.id)
    .orderBy(asc(lunchesTable.scheduledAt));

  let totalParticipants = 0;
  let openSeats = 0;
  for (const l of upcoming) {
    totalParticipants += Number(l.participantCount);
    openSeats += Math.max(
      0,
      Number(l.maxParticipants) - Number(l.participantCount),
    );
  }

  const cuisineMap = new Map<string, number>();
  for (const l of upcoming) {
    cuisineMap.set(l.cuisine, (cuisineMap.get(l.cuisine) ?? 0) + 1);
  }
  const popularCuisines = Array.from(cuisineMap.entries())
    .map(([cuisine, count]) => ({ cuisine, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const nextLunch = upcoming[0] ?? null;

  const payload = {
    upcomingCount: upcoming.length,
    totalParticipants,
    openSeats,
    popularCuisines,
    nextLunch,
  };

  res.json(GetLunchStatsResponse.parse(payload));
});

router.get("/lunches", async (req, res): Promise<void> => {
  const parsed = ListLunchesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const now = new Date();
  const conditions = [gte(lunchesTable.scheduledAt, now)];
  if (parsed.data.cuisine) {
    conditions.push(eq(lunchesTable.cuisine, parsed.data.cuisine));
  }
  if (parsed.data.city) {
    conditions.push(eq(lunchesTable.city, parsed.data.city));
  }

  const lunches = await db
    .select({
      id: lunchesTable.id,
      hostName: lunchesTable.hostName,
      title: lunchesTable.title,
      restaurant: lunchesTable.restaurant,
      cuisine: lunchesTable.cuisine,
      city: lunchesTable.city,
      address: lunchesTable.address,
      scheduledAt: lunchesTable.scheduledAt,
      maxParticipants: lunchesTable.maxParticipants,
      notes: lunchesTable.notes,
      createdAt: lunchesTable.createdAt,
      participantCount: sql<number>`COALESCE(COUNT(${participantsTable.id})::int, 0)`,
    })
    .from(lunchesTable)
    .leftJoin(participantsTable, eq(participantsTable.lunchId, lunchesTable.id))
    .where(and(...conditions))
    .groupBy(lunchesTable.id)
    .orderBy(asc(lunchesTable.scheduledAt));

  res.json(ListLunchesResponse.parse(lunches));
});

router.post("/lunches", async (req, res): Promise<void> => {
  const parsed = CreateLunchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lunch] = await db
    .insert(lunchesTable)
    .values({
      hostName: parsed.data.hostName,
      title: parsed.data.title,
      restaurant: parsed.data.restaurant,
      cuisine: parsed.data.cuisine,
      city: parsed.data.city,
      address: parsed.data.address,
      scheduledAt: new Date(parsed.data.scheduledAt),
      maxParticipants: parsed.data.maxParticipants,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  res.status(201).json({
    ...lunch,
    participantCount: 0,
  });
});

router.get("/lunches/:id", async (req, res): Promise<void> => {
  const params = GetLunchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [lunch] = await db
    .select()
    .from(lunchesTable)
    .where(eq(lunchesTable.id, params.data.id));

  if (!lunch) {
    res.status(404).json({ error: "Lunch not found" });
    return;
  }

  const participants = await db
    .select()
    .from(participantsTable)
    .where(eq(participantsTable.lunchId, params.data.id))
    .orderBy(asc(participantsTable.joinedAt));

  const payload = {
    ...lunch,
    participantCount: participants.length,
    participants,
  };

  res.json(GetLunchResponse.parse(payload));
});

router.delete("/lunches/:id", async (req, res): Promise<void> => {
  const params = DeleteLunchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(lunchesTable)
    .where(eq(lunchesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Lunch not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/lunches/:id/join", async (req, res): Promise<void> => {
  const params = JoinLunchParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = JoinLunchBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  try {
    const participant = await db.transaction(async (tx) => {
      const [lunch] = await tx
        .select()
        .from(lunchesTable)
        .where(eq(lunchesTable.id, params.data.id))
        .for("update");
      if (!lunch) {
        throw new Error("not_found");
      }

      const [{ count }] = await tx
        .select({ count: sql<number>`COUNT(*)::int` })
        .from(participantsTable)
        .where(eq(participantsTable.lunchId, params.data.id));

      if (Number(count) >= lunch.maxParticipants) {
        throw new Error("full");
      }

      const [created] = await tx
        .insert(participantsTable)
        .values({ lunchId: params.data.id, name: body.data.name })
        .returning();
      return created;
    });

    res.status(201).json(participant);
  } catch (err) {
    if (err instanceof Error && err.message === "not_found") {
      res.status(404).json({ error: "Lunch not found" });
      return;
    }
    if (err instanceof Error && err.message === "full") {
      res.status(409).json({ error: "This lunch is full" });
      return;
    }
    throw err;
  }
});

router.delete(
  "/lunches/:id/participants/:participantId",
  async (req, res): Promise<void> => {
    const params = LeaveLunchParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const [deleted] = await db
      .delete(participantsTable)
      .where(
        and(
          eq(participantsTable.id, params.data.participantId),
          eq(participantsTable.lunchId, params.data.id),
        ),
      )
      .returning();

    if (!deleted) {
      res.status(404).json({ error: "Participant not found" });
      return;
    }

    res.sendStatus(204);
  },
);

// Avoid unused import warning when desc is not referenced
void desc;

export default router;
