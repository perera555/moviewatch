// Seed script: `npx prisma db seed` (safe to run again — it only adds what's missing).
// Loads reference data: languages, genres and subscription plans.
// The built-in starter films live in src/lib/data/catalog.ts; titles admins add go in the database.
import { loadEnvConfig } from "@next/env";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { titles } from "../src/lib/data/catalog";

loadEnvConfig(process.cwd());
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  const languages = [
    { code: "en", name: "English", native: "English" },
    { code: "si", name: "Sinhala", native: "සිංහල" },
    { code: "ta", name: "Tamil", native: "தமிழ்" },
    { code: "hi", name: "Hindi", native: "हिन्दी" },
  ];
  for (const l of languages) await db.language.upsert({ where: { code: l.code }, update: {}, create: l });

  const genres = [...new Set(titles.flatMap((t) => t.genres))];
  for (const name of genres) await db.genre.upsert({ where: { name }, update: {}, create: { name, slug: slugify(name) } });

  // Prices are placeholders (0) until you set them — card prices themselves live in Stripe.
  const plans = [
    { tier: "FREE" as const, name: "Free", priceCents: 0, screens: 1 },
    { tier: "STANDARD" as const, name: "Standard", priceCents: 0, screens: 2 },
    { tier: "PREMIUM" as const, name: "Premium", priceCents: 0, screens: 4 },
  ];
  for (const p of plans) await db.subscriptionPlan.upsert({ where: { tier: p.tier }, update: {}, create: p });

  console.log(`Seeded ${languages.length} languages, ${genres.length} genres, ${plans.length} plans.`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
