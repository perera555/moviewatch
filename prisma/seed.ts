// Seed script (roadmap phase 2): `npx prisma db seed`
// Loads the sample catalogue from src/lib/data/catalog.ts into PostgreSQL.
import { PrismaClient } from "@prisma/client";
import { titles } from "../src/lib/data/catalog";

const prisma = new PrismaClient();

async function main() {
  for (const code of [
    { code: "en", name: "English", native: "English" },
    { code: "si", name: "Sinhala", native: "සිංහල" },
    { code: "ta", name: "Tamil", native: "தமிழ்" },
    { code: "hi", name: "Hindi", native: "हिन्दी" },
  ]) {
    await prisma.language.upsert({ where: { code: code.code }, update: {}, create: code });
  }

  for (const t of titles.filter((t) => t.kind === "movie")) {
    await prisma.movie.upsert({
      where: { slug: t.slug },
      update: {},
      create: {
        slug: t.slug,
        title: t.title,
        tagline: t.tagline,
        synopsis: t.synopsis,
        runtime: t.runtime,
        ageRating: t.rating,
        tier: t.tier.toUpperCase() as "FREE" | "STANDARD" | "PREMIUM",
        status: "PUBLISHED",
        genres: {
          connectOrCreate: t.genres.map((g) => ({
            where: { name: g },
            create: { name: g, slug: g.toLowerCase().replace(/[^a-z]+/g, "-") },
          })),
        },
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
