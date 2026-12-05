import { msg } from "@/lib/i18n/translate";

/**
 * Editorial photography for the 2026-12 premium redesign (docs/claude-migration/DESIGN_SYSTEM.md).
 *
 * Every photo here is a free photo from Unsplash under the Unsplash License
 * (https://unsplash.com/license): free for commercial and non-commercial use, no
 * permission or payment needed, attribution appreciated. Only photos listed as free were
 * chosen (no Unsplash+ photos). They are served by Unsplash's own image CDN
 * (images.unsplash.com), which resizes them for free, so they add no Vercel image
 * optimisation or transfer (docs/claude-migration/CDN_USAGE.md).
 *
 * These are illustrative lifestyle photos. None of them shows a LifeZoi member, and no
 * photo here stands in for a real, named person: real people in the Health Encyclopedia's
 * stories keep their own documented photos or none.
 *
 * Rules: no photo is used twice in this list, and the same person never appears twice.
 * `editorial.test.ts` checks the list.
 */

export type EditorialPhoto = {
  /** Unsplash CDN id, the part after images.unsplash.com/. */
  id: string;
  /** The photo's page on Unsplash (credit and license). */
  page: string;
  alt: string;
  /** CSS object-position for the crop. */
  focus?: string;
};

const unsplash = (slug: string) => `https://unsplash.com/photos/${slug}`;

export const EDITORIAL = {
  heroJoy: {
    id: "photo-1546383906-0c780bf53528",
    page: unsplash("woman-spreading-arms-during-daytime-1nQwAqD0gAs"),
    alt: msg("An older woman with silver hair stretches her arms wide among tall trees, eyes closed."),
    focus: "50% 30%",
  },
  friendsTalk: {
    id: "photo-1764173039543-f9f197744e1b",
    page: unsplash("three-seniors-talking-and-smiling-together-GJaWV0YoBeU"),
    alt: msg("Three older friends talk and laugh together."),
    focus: "40% 40%",
  },
  parkExercise: {
    id: "photo-1758798469179-dea5d63257ba",
    page: unsplash("seniors-exercising-together-outdoors-in-a-park-f1VbC8-t37s"),
    alt: msg("A group of older adults exercises together in a leafy park."),
  },
  coupleDance: {
    id: "photo-1758686254555-9bcaba0dd46d",
    page: unsplash("elderly-couple-dancing-joyfully-in-a-living-room-VpGeuzRDYAo"),
    alt: msg("An older couple dances joyfully in their living room."),
    focus: "50% 35%",
  },
  saladBowl: {
    id: "photo-1512621776951-a57141f2eefd",
    page: unsplash("bowl-of-vegetable-salads-IGfIGP5ONV0"),
    alt: msg("A bowl of fresh greens, avocado, tomatoes, and red cabbage."),
  },
  seaRest: {
    id: "photo-1536122522160-72ca6bd783ba",
    page: unsplash("woman-sitting-on-seashore-jeEedhJXoR0"),
    alt: msg("A smiling older woman rests on rocks by the sea."),
    focus: "35% 50%",
  },
  gardenCalm: {
    id: "photo-1596743945439-9a576737280a",
    page: unsplash("woman-in-blue-sleeveless-shirt-sitting-on-chair-mpFCdBq2vcE"),
    alt: msg("A grey-haired woman sits in a garden with her hands together, looking up calmly."),
    focus: "50% 35%",
  },
  forestLight: {
    id: "photo-1770837743733-c847e6385cb7",
    page: unsplash("sunbeams-shining-through-a-lush-green-forest-ovPxIpIZotw"),
    alt: msg("Sunbeams shine through a green forest."),
  },
  gymStretch: {
    id: "photo-1756314355668-7d3056db8600",
    page: unsplash("an-older-woman-with-short-blonde-hair-in-a-gym-qxoyXncsJUA"),
    alt: msg("An older woman with short blonde hair stretches her arm in a gym."),
    focus: "50% 30%",
  },
  valleyHike: {
    id: "photo-1627289496743-8a9a08bb228a",
    page: unsplash("people-hiking-on-green-grass-field-during-daytime-Ms_p0I5DQSM"),
    alt: msg("Hikers walk in a line through a green mountain valley."),
  },
  pilatesStudio: {
    id: "photo-1747239685045-fcbcf98985db",
    page: unsplash("woman-does-pilates-on-a-machine-in-a-studio-5JQxj-zc5ng"),
    alt: msg("A woman exercises on a Pilates reformer in a bright studio."),
  },
  dumbbells: {
    id: "photo-1548544155-4d3802f93013",
    page: unsplash("man-in-blue-shirt-carrying-black-dumbbells-cLWyv4YTbJw"),
    alt: msg("A man in a blue shirt carries a pair of dumbbells."),
  },
  coupleLaugh: {
    id: "photo-1761393268200-6ae672b5556a",
    page: unsplash("man-and-woman-laughing-outdoors-NynbwXAaJTc"),
    alt: msg("An older man and woman laugh together outdoors."),
    focus: "55% 35%",
  },
  headphones: {
    id: "photo-1505740106531-4243f3831c78",
    page: unsplash("black-wireless-headphones-dBwadhWa-lI"),
    alt: msg("Headphones on a warm yellow background."),
  },
  grainBowl: {
    id: "photo-1670816978291-a5cf23d87968",
    page: unsplash("a-bowl-of-food-sitting-on-a-wooden-table-WA8g4G4Go8U"),
    alt: msg("A colourful grain bowl with vegetables on a wooden table."),
  },
  breakfastTable: {
    id: "photo-1490645935967-10de6ba17061",
    page: unsplash("poached-egg-with-vegetables-and-tomatoes-on-blue-plate-jUPOXXRNdcA"),
    alt: msg("A plate of greens, eggs, and avocado on a rustic table."),
  },
  womenTalk: {
    id: "photo-1773227059745-e4ed390faba4",
    page: unsplash("three-women-talking-and-smiling-in-a-room-4O7MT3s9ElY"),
    alt: msg("Three women of different ages talk and smile together."),
  },
  beachTaiChi: {
    id: "photo-1747302653826-42c6cd7295f2",
    page: unsplash("woman-practices-tai-chi-on-the-beach-eVTv0dsBgt8"),
    alt: msg("An older woman practises tai chi on a quiet beach."),
    focus: "50% 40%",
  },
  family: {
    id: "photo-1763809677895-212adca0bc09",
    page: unsplash("a-multi-generational-family-poses-for-a-portrait-outdoors-2YVN8PeiNm4"),
    alt: msg("Three generations of a family sit together outdoors."),
  },
  seatedBands: {
    id: "photo-1658314755811-73c806249f31",
    page: unsplash("a-group-of-people-exercising-kB4FXX1KXhQ"),
    alt: msg("Older adults exercise with resistance bands while seated."),
  },
  womenDanceClass: {
    id: "photo-1702648158754-484755fadf79",
    page: unsplash("a-group-of-older-women-dancing-in-a-room-XDH1y3RTYyI"),
    alt: msg("A group of older women dances together in a bright room."),
  },
  homeStretch: {
    id: "photo-1781698334159-d92aaaa0eef6",
    page: unsplash("woman-with-grey-hair-stretching-in-a-sunlit-room-AQOwYlKAGrg"),
    alt: msg("A woman with grey hair stretches in a sunlit room."),
  },
  wordGame: {
    id: "photo-1528747310874-b78b2322ffc4",
    page: unsplash("closeup-photo-of-scrabble-game-board-mmoyZb1cI0A"),
    alt: msg("A word game board with letter tiles."),
  },
  yogaMat: {
    id: "photo-1616180041016-68e6cbdbf3d6",
    page: unsplash("girl-in-white-long-sleeve-shirt-and-blue-pants-sitting-on-white-floor-8faYlfIB5bs"),
    alt: msg("A woman sits on a yoga mat in a bright, quiet room."),
  },
  parkMeditation: {
    id: "photo-1758274530033-397c9d96b672",
    page: unsplash("woman-meditating-in-a-park-with-arms-raised-AvJpaoRuA80"),
    alt: msg("A person sits cross-legged on a mat in a park with arms raised."),
  },
  seatedTwist: {
    id: "photo-1758599880608-fcaa7104327b",
    page: unsplash("woman-doing-a-seated-spinal-twist-yoga-pose-bJ8QfntS3Gc"),
    alt: msg("A woman does a gentle seated twist on a mat at home."),
  },
  armsUp: {
    id: "photo-1702309515289-0c145a1e6beb",
    page: unsplash("a-woman-with-her-hands-up-in-the-air-0PAp9v-t7e4"),
    alt: msg("An older woman raises both hands in the air."),
  },
  restfulSleep: {
    id: "photo-1688382575775-9aaa5025524e",
    page: unsplash("a-woman-sleeping-on-a-bed-with-a-blue-blanket-6qxUg4jTWdE"),
    alt: msg("A woman sleeps peacefully under a blue blanket."),
  },
  marketVeg: {
    id: "photo-1591586116988-62fe65164f8d",
    page: unsplash("fresh-vegetables-on-market-stall-Zaiuy5dKeCk"),
    alt: msg("Fresh cauliflower, broccoli, radishes, and onions on a market stall."),
  },
} as const satisfies Record<string, EditorialPhoto>;

export type EditorialId = keyof typeof EDITORIAL;

/** A resized copy from Unsplash's free CDN. */
export function editorialUrl(id: EditorialId, width: number, quality = 72): string {
  return `https://images.unsplash.com/${EDITORIAL[id].id}?auto=format&fit=crop&w=${width}&q=${quality}`;
}

/** srcset for a responsive <img>. */
export function editorialSrcSet(id: EditorialId, widths: readonly number[] = [480, 800, 1200, 1600]): string {
  return widths.map((width) => `${editorialUrl(id, width)} ${width}w`).join(", ");
}
