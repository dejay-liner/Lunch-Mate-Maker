import { db, lunchesTable, participantsTable, pool } from "@workspace/db";

async function main() {
  await db.delete(participantsTable);
  await db.delete(lunchesTable);

  const now = new Date();
  const inDays = (d: number, h: number, m = 0) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() + d);
    dt.setHours(h, m, 0, 0);
    return dt;
  };

  const lunches = await db
    .insert(lunchesTable)
    .values([
      {
        hostName: "Maya",
        title: "Ramen run",
        restaurant: "Marufuku Ramen",
        cuisine: "Japanese",
        city: "San Francisco",
        address: "1581 Webster St, San Francisco, CA",
        scheduledAt: inDays(1, 12, 30),
        maxParticipants: 6,
        notes: "Tonkotsu obsessives welcome. We can split a bowl of gyoza.",
      },
      {
        hostName: "Diego",
        title: "Tacos al pastor",
        restaurant: "La Taqueria",
        cuisine: "Mexican",
        city: "San Francisco",
        address: "2889 Mission St, San Francisco, CA",
        scheduledAt: inDays(2, 13, 0),
        maxParticipants: 8,
        notes: "Cash only. Order at the counter, grab a seat outside.",
      },
      {
        hostName: "Priya",
        title: "Slow Thursday thali",
        restaurant: "Vik's Chaat",
        cuisine: "Indian",
        city: "Berkeley",
        address: "2390 Fourth St, Berkeley, CA",
        scheduledAt: inDays(3, 12, 0),
        maxParticipants: 5,
        notes: null,
      },
      {
        hostName: "Sam",
        title: "Quick salad and a walk",
        restaurant: "Mixt",
        cuisine: "Salads",
        city: "San Francisco",
        address: "550 California St, San Francisco, CA",
        scheduledAt: inDays(0, 12, 15),
        maxParticipants: 4,
        notes: "Chill 45-minute lunch, walk back through the park.",
      },
      {
        hostName: "Hana",
        title: "Bahn mi adventure",
        restaurant: "Saigon Sandwich",
        cuisine: "Vietnamese",
        city: "San Francisco",
        address: "560 Larkin St, San Francisco, CA",
        scheduledAt: inDays(4, 12, 45),
        maxParticipants: 6,
        notes: "First-timers especially welcome. Bring cash.",
      },
    ])
    .returning();

  await db.insert(participantsTable).values([
    { lunchId: lunches[0].id, name: "Avery" },
    { lunchId: lunches[0].id, name: "Jordan" },
    { lunchId: lunches[1].id, name: "Riley" },
    { lunchId: lunches[3].id, name: "Casey" },
    { lunchId: lunches[3].id, name: "Mo" },
    { lunchId: lunches[4].id, name: "Theo" },
  ]);

  console.log(`Seeded ${lunches.length} lunches`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
