# Image credits

Every people and lifestyle photo on LifeZoi's members' pages is listed here and in `src/lib/imagery/registry.ts`. The registry is the source of truth; `src/lib/imagery/registry.test.ts` fails if a photo is missing from this file, used twice, or larger than 200 KB.

## How these photos were chosen

- Owner request, 2026-11-22: LifeZoi is for adults from about 30 onward, not only older people. The set shows people in their 30s, 40s, 50s, 60s, 70s and older, men and women, several ethnicities and body types, and no person or photograph twice.
- Only free licenses: CC0, public domain, CC BY 2.0, CC BY-SA 2.0 and CC BY-SA 4.0. No paid stock service and no API key.
- Each photo was downloaded once from Wikimedia Commons, resized to at most 960 px wide, cropped to 4:5 if it was taller than wide, and saved as WebP in `public/imagery/`. Nothing is hotlinked.
- CC BY and CC BY-SA photos show their author and license on the photo, linked to the source page. Resized and cropped copies of CC BY-SA photos are shared under the same CC BY-SA license.
- Ages in the registry (`ages`) are a rough visual impression, kept only to check variety. They are never shown in the app.

## Photos in `public/imagery/`

| File | Where it appears | Author | License | Source |
| --- | --- | --- | --- | --- |
| `/imagery/daily-morning.webp` | LifeZoi Daily on the members' home, beside the welcome (desktop) | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Beautiful_senior_woman_with_curly_hair_doing_yoga_at_home.jpg) |
| `/imagery/daily-calm.webp` | LifeZoi Daily page `/daily`, beside the welcome (desktop) | Amy Serin | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Peaceful-senior-woman-meditating-outdoors.jpg) |
| `/imagery/nutrition.webp` | Nutrition page, beside the heading (desktop) | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Elderly_woman_prepares_vegetables_while_cooking_in_a_home_kitchen_during_the_day.jpg) |
| `/imagery/change-lab.webp` | Dashboard Change Lab tile; Change Lab page | Clem Onojeghuo | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Lady_on_a_bike_(Unsplash).jpg) |
| `/imagery/assessment.webp` | Dashboard assessment tile; first step of the Lifestyle Assessment | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Woman_writing_notes_while_enjoying_a_fresh_fruit_platter_and_juice.jpg) |
| `/imagery/what-if.webp` | Dashboard WHAT IF? tile | pasja1000 (Pixabay) | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Senior-3336451_1920.jpg) |
| `/imagery/progress.webp` | My Wellness Score & Progress | Ed Yourdon | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Jogging_couple.jpg) |
| `/imagery/energy.webp` | Topic: Energy & wellness | Ryan (Toronto) | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Salsa_dancing_(7564732146).jpg) |
| `/imagery/nutrition-topic.webp` | Topic: Nutrition | Leonie Wise | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Healthy_Grocery_Shopping_(Unsplash).jpg) |
| `/imagery/movement.webp` | Topic: Fitness & movement | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Fitness_enthusiast_performs_plank_exercise_at_home_on_yoga_mat.jpg) |
| `/imagery/sleep.webp` | Topic: Sleep & relaxation | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Cozy_modern_bedroom_with_plush_pillows_and_elegant_drapes_in_bright_daylight.jpg) |
| `/imagery/brain.webp` | Brain & Habit Quiz page; also `DAILY_PHOTOS.music` | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Older_man_plays_acoustic_guitar_while_sitting_in_a_chair.jpg) |
| `/imagery/brain-reading.webp` | Topic: Brain health | Tamarcus Brown | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Reading_in_Atlanta_(Unsplash).jpg) |
| `/imagery/heart.webp` | Topic: Heart health | U.S. Forest Service, Pacific Northwest Region | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Latino_Family_using_Accessible_Trail_at_Lost_Lake-Mt_Hood_(26364107981).jpg) |
| `/imagery/longevity.webp` | Topic: Longevity | Anna Frodesiak | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Haikou_People%27s_Park_-_people_practicing_t%27ai_chi_ch%27uan_(tai_chi)_-_01.jpg) |

## Original illustrations

These were drawn for LifeZoi as SVG code. They have no outside source.

| Component | What it is |
| --- | --- |
| `src/components/imagery/assistant-mascot.tsx` | The Wellness Assistant's character: a calm helper robot with a heart emblem, in royal purple, lavender, teal, sage, ivory and gold. Used on the dashboard tile and the Wellness Assistant page. |
| `src/components/imagery/topic-glyph.tsx` | Seven small line drawings (sun, apple, walker, moon, brain, heart with pulse, tree) for the topic cards. |
| `src/components/companion/art.tsx` | Earlier LifeZoi illustrations, unchanged. |

## Photos that were already on `main`

Unchanged by this work. Landing-page images are in `public/home/`, and page photos in `public/pages/` with credits in `src/components/page-photo.tsx` (CC0, via Wikimedia Commons).

## Adding a photo

1. Use a CC0, public-domain or CC BY / CC BY-SA photo. Check that the person or photo is not already in the registry.
2. Resize to at most 960 px wide, save as WebP under 200 KB in `public/imagery/`.
3. Add an entry to `PHOTOS` in `src/lib/imagery/registry.ts` with `alt` text in `msg(...)`, the credit, and a rough `ages` band.
4. Add a row here, add the `alt` text to the uk, ru and el catalogs (`node scripts/i18n-merge.mjs . pages <file>`), and run `npm test`.

## Editorial photos (premium pass, 2026-12-05)

Free Unsplash photos under the [Unsplash License](https://unsplash.com/license) (free to use, no permission needed). Each was downloaded once at 1200 px wide, saved as WebP, and stored as `public/editorial/<key>.webp`; nothing is loaded from Unsplash at run time. Listed in `src/lib/imagery/editorial.ts`; `editorial.test.ts` checks that none is listed twice and that every stored file exists, is WebP, is 1200 px wide, and is under 250 KB. Illustrative only: none shows a LifeZoi member or stands in for a named person.

| Key | What it shows | Source |
| --- | --- | --- |
| `heroJoy` | An older woman with silver hair stretches her arms wide among tall trees, eyes closed. | [Unsplash](https://unsplash.com/photos/woman-spreading-arms-during-daytime-1nQwAqD0gAs) |
| `friendsTalk` | Three older friends talk and laugh together. | [Unsplash](https://unsplash.com/photos/three-seniors-talking-and-smiling-together-GJaWV0YoBeU) |
| `parkExercise` | A group of older adults exercises together in a leafy park. | [Unsplash](https://unsplash.com/photos/seniors-exercising-together-outdoors-in-a-park-f1VbC8-t37s) |
| `coupleDance` | An older couple dances joyfully in their living room. | [Unsplash](https://unsplash.com/photos/elderly-couple-dancing-joyfully-in-a-living-room-VpGeuzRDYAo) |
| `saladBowl` | A bowl of fresh greens, avocado, tomatoes, and red cabbage. | [Unsplash](https://unsplash.com/photos/bowl-of-vegetable-salads-IGfIGP5ONV0) |
| `seaRest` | A smiling older woman rests on rocks by the sea. | [Unsplash](https://unsplash.com/photos/woman-sitting-on-seashore-jeEedhJXoR0) |
| `gardenCalm` | A grey-haired woman sits in a garden with her hands together, looking up calmly. | [Unsplash](https://unsplash.com/photos/woman-in-blue-sleeveless-shirt-sitting-on-chair-mpFCdBq2vcE) |
| `forestLight` | Sunbeams shine through a green forest. | [Unsplash](https://unsplash.com/photos/sunbeams-shining-through-a-lush-green-forest-ovPxIpIZotw) |
| `gymStretch` | An older woman with short blonde hair stretches her arm in a gym. | [Unsplash](https://unsplash.com/photos/an-older-woman-with-short-blonde-hair-in-a-gym-qxoyXncsJUA) |
| `valleyHike` | Hikers walk in a line through a green mountain valley. | [Unsplash](https://unsplash.com/photos/people-hiking-on-green-grass-field-during-daytime-Ms_p0I5DQSM) |
| `pilatesStudio` | A woman exercises on a Pilates reformer in a bright studio. | [Unsplash](https://unsplash.com/photos/woman-does-pilates-on-a-machine-in-a-studio-5JQxj-zc5ng) |
| `dumbbells` | A man in a blue shirt carries a pair of dumbbells. | [Unsplash](https://unsplash.com/photos/man-in-blue-shirt-carrying-black-dumbbells-cLWyv4YTbJw) |
| `coupleLaugh` | An older man and woman laugh together outdoors. | [Unsplash](https://unsplash.com/photos/man-and-woman-laughing-outdoors-NynbwXAaJTc) |
| `headphones` | Headphones on a warm yellow background. | [Unsplash](https://unsplash.com/photos/black-wireless-headphones-dBwadhWa-lI) |
| `grainBowl` | A colourful grain bowl with vegetables on a wooden table. | [Unsplash](https://unsplash.com/photos/a-bowl-of-food-sitting-on-a-wooden-table-WA8g4G4Go8U) |
| `breakfastTable` | A plate of greens, eggs, and avocado on a rustic table. | [Unsplash](https://unsplash.com/photos/poached-egg-with-vegetables-and-tomatoes-on-blue-plate-jUPOXXRNdcA) |
| `womenTalk` | Three women of different ages talk and smile together. | [Unsplash](https://unsplash.com/photos/three-women-talking-and-smiling-in-a-room-4O7MT3s9ElY) |
| `beachTaiChi` | An older woman practises tai chi on a quiet beach. | [Unsplash](https://unsplash.com/photos/woman-practices-tai-chi-on-the-beach-eVTv0dsBgt8) |
| `family` | Three generations of a family sit together outdoors. | [Unsplash](https://unsplash.com/photos/a-multi-generational-family-poses-for-a-portrait-outdoors-2YVN8PeiNm4) |
| `seatedBands` | Older adults exercise with resistance bands while seated. | [Unsplash](https://unsplash.com/photos/a-group-of-people-exercising-kB4FXX1KXhQ) |
| `womenDanceClass` | A group of older women dances together in a bright room. | [Unsplash](https://unsplash.com/photos/a-group-of-older-women-dancing-in-a-room-XDH1y3RTYyI) |
| `homeStretch` | A woman with grey hair stretches in a sunlit room. | [Unsplash](https://unsplash.com/photos/woman-with-grey-hair-stretching-in-a-sunlit-room-AQOwYlKAGrg) |
| `wordGame` | A word game board with letter tiles. | [Unsplash](https://unsplash.com/photos/closeup-photo-of-scrabble-game-board-mmoyZb1cI0A) |
| `yogaMat` | A woman sits on a yoga mat in a bright, quiet room. | [Unsplash](https://unsplash.com/photos/girl-in-white-long-sleeve-shirt-and-blue-pants-sitting-on-white-floor-8faYlfIB5bs) |
| `parkMeditation` | A person sits cross-legged on a mat in a park with arms raised. | [Unsplash](https://unsplash.com/photos/woman-meditating-in-a-park-with-arms-raised-AvJpaoRuA80) |
| `seatedTwist` | A woman does a gentle seated twist on a mat at home. | [Unsplash](https://unsplash.com/photos/woman-doing-a-seated-spinal-twist-yoga-pose-bJ8QfntS3Gc) |
| `armsUp` | An older woman raises both hands in the air. | [Unsplash](https://unsplash.com/photos/a-woman-with-her-hands-up-in-the-air-0PAp9v-t7e4) |
| `restfulSleep` | A woman sleeps peacefully under a blue blanket. | [Unsplash](https://unsplash.com/photos/a-woman-sleeping-on-a-bed-with-a-blue-blanket-6qxUg4jTWdE) |
| `marketVeg` | Fresh cauliflower, broccoli, radishes, and onions on a market stall. | [Unsplash](https://unsplash.com/photos/fresh-vegetables-on-market-stall-Zaiuy5dKeCk) |
