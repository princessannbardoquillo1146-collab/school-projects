// Shared book data used by the Library and Reader pages.
const BOOKS = [
  {
    id: "little-red-hen",
    title: "The Little Red Hen",
    source: "Traditional Folk Tale",
    category: "Folk Tale",
    level: "Beginner",
    emoji: "🐔",
    cover: "linear-gradient(135deg, #f6a26b, #e5674a)",
    description:
      "A hard-working hen learns that those who don't help shouldn't share the reward.",
    pages: [
      "Once upon a time, a Little Red Hen lived on a farm with a lazy dog, a sleepy cat, and a noisy duck. One sunny morning, she found a few grains of wheat lying on the ground.",
      "\"Who will help me plant this wheat?\" asked the Little Red Hen. \"Not I,\" said the dog. \"Not I,\" said the cat. \"Not I,\" said the duck. \"Then I will do it myself,\" said the Little Red Hen. And she did.",
      "When the wheat was ready, she asked again, \"Who will help me cut the wheat? Who will help me take it to the mill? Who will help me bake the bread?\" Each time the answer was the same. \"Not I!\" So the Little Red Hen did it all herself.",
      "When the warm bread was ready, everyone came running. \"I will help you eat it!\" they all said. But the Little Red Hen smiled and said, \"No, I will eat it myself.\" And she shared it only with her little chicks, who had helped her along the way.",
    ],
  },
  {
    id: "ugly-duckling",
    title: "The Ugly Duckling",
    source: "Hans Christian Andersen",
    category: "Fairy Tale",
    level: "Intermediate",
    emoji: "🦢",
    cover: "linear-gradient(135deg, #8ec5fc, #6b8cff)",
    description:
      "A lonely little bird discovers he is beautiful in his own special way.",
    pages: [
      "On a warm summer day, a mother duck watched her eggs hatch. Out came fluffy yellow ducklings — and one big, gray, awkward duckling. The other animals laughed at him and called him ugly.",
      "Feeling sad, the little duckling left the pond and wandered alone through fields and forests. Winter came, and he was cold and lonely. But he never gave up hope.",
      "When spring arrived, the duckling saw beautiful white birds gliding on a lake. He walked to the water and looked at his reflection. He was no longer a gray duckling — he had grown into a graceful swan!",
      "The other swans welcomed him warmly. He learned that being different was not being ugly — it was simply being on the way to becoming who he was meant to be.",
    ],
  },
  {
    id: "tortoise-and-hare",
    title: "The Tortoise and the Hare",
    source: "Aesop's Fables",
    category: "Fable",
    level: "Beginner",
    emoji: "🐢",
    cover: "linear-gradient(135deg, #a8e6a1, #4caf7d)",
    description:
      "Slow and steady wins the race — a timeless lesson about patience.",
    pages: [
      "A proud hare loved to brag about how fast he could run. \"No one can beat me!\" he shouted. A quiet tortoise smiled and said, \"I will race you.\" All the animals laughed — but the race was set.",
      "When the race began, the hare zoomed ahead. The tortoise walked slowly, one careful step at a time. Confident he would win, the hare stopped to nap under a tree.",
      "While the hare slept, the tortoise kept walking. Step by step. Slow and steady. When the hare finally woke up, he was surprised to see the tortoise near the finish line.",
      "The hare ran with all his might, but it was too late. The tortoise had already won. And that is how everyone learned: slow and steady wins the race.",
    ],
  },
  {
    id: "cinderella",
    title: "Cinderella",
    source: "Charles Perrault",
    category: "Fairy Tale",
    level: "Intermediate",
    emoji: "👑",
    cover: "linear-gradient(135deg, #f9c5d1, #c58ef7)",
    description: "A kind girl's dreams come true with a little help from magic.",
    pages: [
      "Cinderella was a kind young girl who lived with her stepmother and two stepsisters. They made her do all the work, but she stayed gentle and hopeful.",
      "One day, the king announced a grand ball. The stepsisters went, but Cinderella was left behind in tears. Suddenly, her Fairy Godmother appeared and turned her rags into a beautiful gown, and a pumpkin into a shining carriage.",
      "At the ball, the prince could not take his eyes off her. But at midnight, Cinderella had to run — leaving behind a single glass slipper on the palace steps.",
      "The prince searched the whole kingdom until the slipper fit Cinderella perfectly. They were married, and she never forgot to be kind to everyone she met.",
    ],
  },
  {
    id: "three-little-pigs",
    title: "The Three Little Pigs",
    source: "Traditional Folk Tale",
    category: "Folk Tale",
    level: "Beginner",
    emoji: "🐷",
    cover: "linear-gradient(135deg, #ffb4a2, #ff7f50)",
    description: "Three brothers learn that hard work builds the strongest home.",
    pages: [
      "Once there were three little pigs who set off to build their own houses. The first built his house of straw. The second used sticks. The third worked hard and built his of strong bricks.",
      "A hungry wolf came along. He huffed and puffed and blew down the straw house! He huffed and puffed and blew down the stick house! The two little pigs ran to their brother's brick home.",
      "The wolf huffed and puffed with all his might — but the brick house did not move. No matter how hard he tried, he could not blow it down.",
      "The three little pigs celebrated safely inside. They learned that a little extra effort can protect you when trouble comes knocking.",
    ],
  },
  {
    id: "boy-who-cried-wolf",
    title: "The Boy Who Cried Wolf",
    source: "Aesop's Fables",
    category: "Fable",
    level: "Advanced",
    emoji: "🐺",
    cover: "linear-gradient(135deg, #b8b8d1, #6b6b8c)",
    description: "A shepherd boy learns why telling the truth matters.",
    pages: [
      "A young shepherd boy watched sheep on a quiet hill. It was boring work, so one day he shouted, \"Wolf! Wolf!\" The villagers ran up to help — but there was no wolf. The boy laughed.",
      "The next day, he did it again. \"Wolf! Wolf!\" The villagers came running. Again, there was no wolf. This time, they were angry.",
      "Then one afternoon, a real wolf appeared! The boy shouted with all his might, \"Wolf! Wolf!\" — but no one came. They thought it was another trick.",
      "The wolf scared away the sheep, and the boy sat alone, sad and sorry. He learned an important lesson that day: no one believes a person who often tells lies — even when they tell the truth.",
    ],
  },
];

const CATEGORIES = ["All", "Fable", "Fairy Tale", "Folk Tale"];
