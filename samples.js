import { render } from "./audio.js";
import { writeFile } from "node:fs/promises";
const items = [
  [
    "The Last Transmission",
    "Sci-Fi",
    "Alan",
    "For two hundred years, the only voice in my helmet was my own. Then, on the far side of a nameless moon, the radio clicked. A little girl was counting down from ten. I knew that voice. At six, she started to giggle. At three, I heard my father call from the kitchen. At one, the sky went white. And there I was, standing barefoot on the lawn, watching my first rocket launch. In my hand was a toy radio. From its tiny speaker, an old woman whispered, Take the long way home. I pressed the button and began to count.",
  ],
  [
    "Kingdom of Ember",
    "Fantasy",
    "Iris",
    "Every evening, the youngest apprentice climbed the tallest tower to light the sun for tomorrow. It was a small job. A twist of the key, a pinch of salt, a whispered wish. But tonight the brass cage was empty. A trail of warm footprints led down the stairs, across the courtyard, and into the village bakery. There, beside a cold oven, sat a boy made of flame. Just once, he said, I'd like to watch the sunrise. So the apprentice borrowed a thousand mirrors and asked every villager for a candle. At dawn, they held the light up to him.",
  ],
  [
    "Stillwater",
    "Horror",
    "Alan",
    "The rental agreement had one strange clause. Never count the windows from the lake. On our last evening I took the boat out. Six warm squares of light shone through the trees. In the reflection there were seven. A man stood behind the extra pane, waving both arms. I bent over the water. He wore my coat. His lips were moving, so I leaned closer. The boat tipped. Now, every evening, I watch the new guests arrive. I wave until my arms ache. Nobody ever thinks to look down.",
  ],
  [
    "Neon Shadows",
    "Mystery",
    "Iris",
    "The rain in this city costs a credit a minute. Somebody had paid for three straight weeks. I traced the payments to a flower shop under the old railway. The owner handed me a magnifying glass and pointed to a puddle. Look at the ripples, she said. Between the circles of falling rain, a pair of invisible feet walked slowly past us. Another pair followed. Then hundreds more. The missing people of District Nine, all walking home. I checked my balance. I could afford another hour. I bought it.",
  ],
  [
    "Beyond the Rift",
    "Sci-Fi",
    "Iris",
    "The door to Mars opened in a laundromat. Every Tuesday, between the rinse and the spin, red dust drifted under machine twelve. I left a note. Does anyone need anything? A week later a list came back. Water. Batteries. One photograph of the ocean. I sent everything. This morning a parcel arrived, wrapped in my missing sock. Inside was the first flower ever grown on Mars.",
  ],
  [
    "The Glass Crown",
    "Fantasy",
    "Alan",
    "The crown showed the future to anyone who wore it. Kings went mad. Queens wept. The thief who stole it laughed so hard he nearly fell from the palace roof. In every future, he saw himself returning it. So he melted it down and made a pair of spectacles. Now the village children take turns looking through them. They see nothing but possibilities.",
  ],
];
let stories = [];
for (const [cover, [title, genre, voice, text]] of items.entries()) {
  const { duration, segments } = await render(
    "public/story" + cover,
    text,
    voice,
    { genre },
  );
  stories.push({
    id: String(cover),
    title,
    genre,
    voice,
    text,
    cover: cover % 4,
    duration,
    segments,
    url: "/story" + cover + ".mp3",
  });
  console.log(title, duration);
}
await writeFile("public/stories.json", JSON.stringify(stories));
