import type { Title } from "@/types/catalog";

/**
 * Free films that stream in full from the Internet Archive (no storage used).
 *
 * - Creative Commons: Blender Studio open movies (CC BY — commercial streaming
 *   allowed with the credit shown).
 * - Public domain classics: chosen so the film is out of copyright in the US
 *   (released before 1930) AND its director died more than 70 years ago, so it is
 *   also free in "life + 70" countries. Public-domain status still differs by
 *   country — confirm for each launch territory.
 *
 * Every link was checked to return H.264 MP4 video (plays on every device).
 */

const IA = "https://archive.org/download/";
const THUMB = "https://archive.org/services/img/";

type Film = Omit<Title, "kind" | "availability" | "tier" | "id" | "posterUrl" | "backdropUrl" | "videoUrl" | "credit" | "tagline" | "country"> & {
  ia: string;
  file: string;
  tagline?: string;
  country?: string;
  licence: "cc" | "pd";
  licenceText?: string;
};

function film(f: Film): Title {
  const { ia, file, licence, licenceText, ...rest } = f;
  return {
    ...rest,
    id: `ff-${f.slug}`,
    kind: "movie",
    tagline: f.tagline ?? "",
    country: f.country ?? "",
    availability: "watch-now",
    tier: "free",
    posterUrl: THUMB + ia,
    backdropUrl: THUMB + ia,
    videoUrl: IA + ia + "/" + file.split("/").map(encodeURIComponent).join("/"),
    credit:
      licence === "cc"
        ? `${f.title} © Blender Foundation — ${licenceText ?? "CC BY"}. Copy via the Internet Archive.`
        : `${f.title} (${f.year}), dir. ${f.director} — public domain. Copy via the Internet Archive.`,
  };
}

export const FREE_FILMS: Title[] = [
  // ── Creative Commons (Blender Studio) ──────────────────────
  film({
    slug: "tears-of-steel", title: "Tears of Steel", year: 2012, runtime: 12, rating: "PG", score: 6.5,
    tagline: "Save the world. Again.",
    synopsis: "In a future Amsterdam overrun by giant robots, a group of warriors and scientists stage a desperate experiment: recreate a single moment from the past to save the world. A live-action sci-fi short with Hollywood-grade effects, made entirely with open-source tools.",
    genres: ["Sci-Fi", "Action"], language: "English", country: "NL",
    cast: ["Derek de Lint", "Sergio Hasselbaink", "Vanja Rukavina", "Denise Rebergen"], director: "Ian Hubert",
    palette: ["#0d1b2a", "#4cc9f0"], ia: "Tears-of-Steel", file: "tears_of_steel_1080p.mp4", licence: "cc", licenceText: "CC BY 3.0 (mango.blender.org)",
    trending: true,
  }),
  film({
    slug: "cosmos-laundromat", title: "Cosmos Laundromat", year: 2015, runtime: 12, rating: "PG", score: 7.1,
    tagline: "Every life deserves a second chance.",
    synopsis: "On a desolate island, a suicidal sheep named Franck meets a quirky salesman who offers him the gift of a lifetime — and sends him tumbling through a series of strange new lives.",
    genres: ["Animation", "Fantasy", "Comedy"], language: "English", country: "NL",
    cast: ["Pierre Bokma", "Reinout Scholten van Aschat"], director: "Mathieu Auvray",
    palette: ["#1b263b", "#e0aaff"], ia: "CosmosLaundromatFirstCycle", file: "Cosmos Laundromat - First Cycle (1080p).mp4", licence: "cc", licenceText: "CC BY 4.0 (gooseberry.blender.org)",
  }),
  film({
    slug: "spring", title: "Spring", year: 2019, runtime: 8, rating: "G", score: 7.5,
    tagline: "The spirits of the mountain are waking.",
    synopsis: "A shepherd girl and her dog face ancient spirits in order to bring spring back to their frozen mountain. A wordless, breathtaking fable from Blender Studio.",
    genres: ["Animation", "Fantasy", "Family"], language: "No dialogue", country: "NL",
    cast: [], director: "Andy Goralczyk",
    palette: ["#1d3557", "#a8dadc"], ia: "springopenmovie", file: "springopenmovie.ia.mp4", licence: "cc", licenceText: "CC BY 4.0",
  }),
  film({
    slug: "sprite-fright", title: "Sprite Fright", year: 2021, runtime: 10, rating: "PG-13", score: 7.3,
    tagline: "Leave nothing but footprints.",
    synopsis: "A group of rowdy teenagers on a weekend trip to the forest disturb the wrong mushroom-like creatures — tiny, adorable and absolutely murderous. A 1980s-style horror comedy.",
    genres: ["Animation", "Horror", "Comedy"], language: "English", country: "NL",
    cast: ["Flynn Clunie", "Sinéad Kelly"], director: "Matthew Luhn",
    palette: ["#2d1e2f", "#f28482"], ia: "sprite-fright", file: "Sprite Fright - Open Movie by Blender Studio-804p.mp4", licence: "cc", licenceText: "CC BY 4.0",
    trending: true,
  }),
  film({
    slug: "caminandes-llama-drama", title: "Caminandes: Llama Drama", year: 2013, runtime: 2, rating: "G", score: 6.9,
    tagline: "One llama. One fence. No way through?",
    synopsis: "Koro the llama wants to get to the other side of the road in Patagonia — but a new fence stands in his way.",
    genres: ["Animation", "Comedy", "Family"], language: "No dialogue", country: "AR",
    cast: [], director: "Pablo Vazquez",
    palette: ["#283618", "#dda15e"], ia: "Caminandes1LlamaDrama", file: "01_llama_drama_1080p.mp4", licence: "cc", licenceText: "CC BY 3.0",
  }),
  film({
    slug: "caminandes-gran-dillama", title: "Caminandes: Gran Dillama", year: 2013, runtime: 2, rating: "G", score: 7.0,
    tagline: "The grass is always greener…",
    synopsis: "Koro spots tasty-looking grass on the far side of an electric fence. How hard could it be?",
    genres: ["Animation", "Comedy", "Family"], language: "No dialogue", country: "AR",
    cast: [], director: "Pablo Vazquez",
    palette: ["#344e41", "#e9c46a"], ia: "Caminandes2GranDillama", file: "02_gran_dillama_1080p.mp4", licence: "cc", licenceText: "CC BY 3.0",
  }),
  film({
    slug: "caminandes-llamigos", title: "Caminandes: Llamigos", year: 2016, runtime: 3, rating: "G", score: 7.3,
    tagline: "Winter in Patagonia. One berry left.",
    synopsis: "In the middle of winter, Koro meets Oti, a pesky penguin, and the two of them fight over the very last berry.",
    genres: ["Animation", "Comedy", "Family"], language: "No dialogue", country: "AR",
    cast: [], director: "Pablo Vazquez",
    palette: ["#14213d", "#90e0ef"], ia: "CaminandesLlamigos", file: "Caminandes_ Llamigos-1080p.mp4", licence: "cc", licenceText: "CC BY 3.0",
  }),

  // ── Public-domain classics ─────────────────────────────────
  film({
    slug: "a-trip-to-the-moon", title: "A Trip to the Moon", year: 1902, runtime: 13, rating: "G", score: 8.1,
    tagline: "The first science-fiction film.",
    synopsis: "A group of astronomers is fired from a giant cannon to the Moon, where they meet its strange inhabitants. Georges Méliès's dazzling, world-famous fantasy — the rocket in the Moon's eye is one of cinema's most iconic images.",
    genres: ["Sci-Fi", "Fantasy", "Classic"], language: "Silent", country: "FR",
    cast: ["Georges Méliès", "Bleuette Bernon"], director: "Georges Méliès",
    palette: ["#0b090a", "#f5cb5c"], ia: "ATripToTheMoonGeorgeMelies", file: "A Trip to the Moon-George Méliès.mp4", licence: "pd",
    featured: true, trending: true,
  }),
  film({
    slug: "the-great-train-robbery", title: "The Great Train Robbery", year: 1903, runtime: 12, rating: "PG", score: 7.2,
    tagline: "The first Western.",
    synopsis: "Bandits hold up a steam train, rob the passengers and flee into the wilderness with a posse on their trail. The groundbreaking short that invented the Western — ending with its famous shot of an outlaw firing at the audience.",
    genres: ["Western", "Action", "Classic"], language: "Silent", country: "US",
    cast: ["Justus D. Barnes", "Broncho Billy Anderson"], director: "Edwin S. Porter",
    palette: ["#3c2f2f", "#d4a373"], ia: "0053_Great_Train_Robbery_The", file: "0053_Great_Train_Robbery_The_05_38_48_00_3mb.mp4", licence: "pd",
  }),
  film({
    slug: "gertie-the-dinosaur", title: "Gertie the Dinosaur", year: 1914, runtime: 12, rating: "G", score: 7.1,
    tagline: "The first animated star.",
    synopsis: "Cartoonist Winsor McCay bets his friends he can bring a dinosaur to life — and introduces Gertie, a playful brontosaurus with a personality all her own. A landmark of early animation.",
    genres: ["Animation", "Comedy", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Winsor McCay"], director: "Winsor McCay",
    palette: ["#2b2d42", "#8d99ae"], ia: "GertieTheDinosaur", file: "Gertie the Dinosaur (1914) - World's 1st Keyframe Animation Cartoon - Winsor McCay-TGXC8gXOPoU.mp4", licence: "pd",
  }),
  film({
    slug: "intolerance", title: "Intolerance", year: 1916, runtime: 176, rating: "PG", score: 7.7,
    tagline: "Love's struggle throughout the ages.",
    synopsis: "Four stories from four ages — ancient Babylon, the life of Christ, the St. Bartholomew's Day massacre and modern America — interweave to show how intolerance has shaped history. D. W. Griffith's colossal epic, with some of the largest sets ever built.",
    genres: ["Drama", "History", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Lillian Gish", "Mae Marsh", "Robert Harron", "Constance Talmadge"], director: "D. W. Griffith",
    palette: ["#432818", "#bb9457"], ia: "Intolerance", file: "Intolerance_512kb.mp4", licence: "pd",
  }),
  film({
    slug: "broken-blossoms", title: "Broken Blossoms", year: 1919, runtime: 89, rating: "PG", score: 7.4,
    tagline: "A tale of tenderness in the London fog.",
    synopsis: "In London's Limehouse district, a gentle Chinese immigrant shelters a young woman from her brutal father, and a fragile love begins. A haunting, tragic romance starring Lillian Gish.",
    genres: ["Drama", "Romance", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Lillian Gish", "Richard Barthelmess", "Donald Crisp"], director: "D. W. Griffith",
    palette: ["#22223b", "#c9ada7"], ia: "Broken.Blossoms", file: "Broken_Blossoms.mp4", licence: "pd",
  }),
  film({
    slug: "way-down-east", title: "Way Down East", year: 1920, runtime: 148, rating: "PG", score: 7.4,
    tagline: "A simple story of plain people.",
    synopsis: "A naive country girl is deceived into a sham marriage, then struggles to rebuild her life on a New England farm — leading to the legendary rescue on the breaking ice of a frozen river.",
    genres: ["Drama", "Romance", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Lillian Gish", "Richard Barthelmess", "Lowell Sherman"], director: "D. W. Griffith",
    palette: ["#1b3a4b", "#caf0f8"], ia: "WayDownEast_201312", file: "Way-Down-East-v2.mp4", licence: "pd",
  }),
  film({
    slug: "within-our-gates", title: "Within Our Gates", year: 1920, runtime: 77, rating: "PG-13", score: 6.9,
    tagline: "A powerful answer to The Birth of a Nation.",
    synopsis: "A young African-American teacher travels north to raise money for a school in the rural South, and confronts the racism and violence of post-war America. The oldest surviving feature by an African-American director.",
    genres: ["Drama", "History", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Evelyn Preer", "Flo Clements", "James D. Ruffin"], director: "Oscar Micheaux",
    palette: ["#3a0ca3", "#f72585"], ia: "withinOurGates1920", file: "WithinOurGates1919.mp4", licence: "pd",
  }),
  film({
    slug: "nanook-of-the-north", title: "Nanook of the North", year: 1922, runtime: 78, rating: "G", score: 7.6,
    tagline: "A story of life and love in the actual Arctic.",
    synopsis: "The daily struggle of an Inuit hunter and his family in the Canadian Arctic — building an igloo, hunting walrus and surviving the cold. The first feature-length documentary.",
    genres: ["Documentary", "Adventure", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Allakariallak"], director: "Robert J. Flaherty",
    palette: ["#e0fbfc", "#3d5a80"], ia: "NanookOfTheNorth-HD", file: "nanook of the north.mp4", licence: "pd",
  }),
  film({
    slug: "the-hunchback-of-notre-dame-1923", title: "The Hunchback of Notre Dame", year: 1923, runtime: 101, rating: "PG", score: 7.1,
    tagline: "The bells of Notre Dame toll for Quasimodo.",
    synopsis: "In medieval Paris, the deformed bell-ringer Quasimodo falls for the kind gypsy dancer Esmeralda, and must defend her against a scheming nobleman and an angry mob. Lon Chaney's unforgettable performance.",
    genres: ["Drama", "Romance", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Lon Chaney", "Patsy Ruth Miller", "Norman Kerry"], director: "Wallace Worsley",
    palette: ["#3e2723", "#d7ccc8"], ia: "The_Hunchback_of_Notre_Dame", file: "The_Hunchback_of_Notre_Dame_512kb.mp4", licence: "pd",
  }),
  film({
    slug: "the-phantom-of-the-opera-1925", title: "The Phantom of the Opera", year: 1925, runtime: 106, rating: "PG", score: 7.5,
    tagline: "The man behind the mask.",
    synopsis: "A disfigured musical genius haunts the Paris Opera House, coaching a young soprano to stardom and terrorising anyone who stands in her way. Includes the legendary unmasking scene.",
    genres: ["Horror", "Romance", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["Lon Chaney", "Mary Philbin", "Norman Kerry"], director: "Rupert Julian",
    palette: ["#10002b", "#c77dff"], ia: "ThePhantomoftheOpera", file: "Phantom_of_the_Opera_512kb.mp4", licence: "pd",
    trending: true,
  }),
  film({
    slug: "battleship-potemkin", title: "Battleship Potemkin", year: 1925, runtime: 73, rating: "PG-13", score: 7.9,
    tagline: "The film that changed the art of editing.",
    synopsis: "In 1905, sailors aboard the Russian battleship Potemkin rebel against their officers over rotten food, sparking an uprising in Odessa. Famous for the Odessa Steps sequence, one of the most influential scenes ever filmed.",
    genres: ["Drama", "History", "Classic"], language: "Silent (English intertitles)", country: "RU",
    cast: ["Aleksandr Antonov", "Vladimir Barsky", "Grigori Aleksandrov"], director: "Sergei Eisenstein",
    palette: ["#212529", "#e63946"], ia: "PhantasmagoriaTheater-BattleshipPotemkin1925396", file: "PhantasmagoriaTheater-BattleshipPotemkin1925396.mp4", licence: "pd",
  }),
  film({
    slug: "faust-1926", title: "Faust", year: 1926, runtime: 116, rating: "PG", score: 8.0,
    tagline: "A soul for youth.",
    synopsis: "The demon Mephisto wagers with an archangel that he can corrupt the good scholar Faust — and offers him youth and love in exchange for his soul. F. W. Murnau's visually stunning fantasy.",
    genres: ["Fantasy", "Horror", "Classic"], language: "Silent (English intertitles)", country: "DE",
    cast: ["Gösta Ekman", "Emil Jannings", "Camilla Horn"], director: "F. W. Murnau",
    palette: ["#0b0b0b", "#ff9f1c"], ia: "FaustF.W.MurnauSilentFilm", file: "Faust2.mp4", licence: "pd",
  }),
  film({
    slug: "sunrise", title: "Sunrise: A Song of Two Humans", year: 1927, runtime: 94, rating: "PG", score: 8.1,
    tagline: "A song of two humans.",
    synopsis: "Tempted by a woman from the city, a farmer plots to drown his wife — then rediscovers his love for her during one extraordinary day in the city. Winner at the very first Academy Awards and often called one of the greatest films ever made.",
    genres: ["Drama", "Romance", "Classic"], language: "Silent (English intertitles)", country: "US",
    cast: ["George O'Brien", "Janet Gaynor", "Margaret Livingston"], director: "F. W. Murnau",
    palette: ["#03045e", "#ffb703"], ia: "sunrise-a-song-of-two-humans-f.-w.-murnau-1927", file: "Sunrise A Song of Two Humans - F.W. Murnau (1927).ia.mp4", licence: "pd",
    featured: true,
  }),
  film({
    slug: "man-with-a-movie-camera", title: "Man with a Movie Camera", year: 1929, runtime: 67, rating: "G", score: 8.3,
    tagline: "A day in the life of the city.",
    synopsis: "A cameraman roams Soviet cities from dawn to dusk, capturing work, play, birth and death in a dizzying symphony of images — with no actors, no story and no intertitles. Voted the greatest documentary of all time.",
    genres: ["Documentary", "Classic"], language: "Silent", country: "UA",
    cast: ["Mikhail Kaufman"], director: "Dziga Vertov",
    palette: ["#14213d", "#fca311"], ia: "ChelovekskinoapparatomManWithAMovieCamera", file: "Chelovek_s_kino-apparatom_512kb.mp4", licence: "pd",
  }),
];
