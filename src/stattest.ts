import { Task } from "grimoire-kolmafia";
import { buy, create, myBasestat, myBuffedstat, use } from "kolmafia";
import {
  $effect,
  $effects,
  $familiar,
  $item,
  $items,
  $skill,
  $stat,
  CommunityService,
  have,
} from "libram";

import { aprilShieldTask, beachTask, potionTask, restore, skillTask, songTask } from "./commons";
import { CSQuest } from "./engine";

const SKILL_BUFFS = {
  MUSCLE: $effects`Rage of the Reindeer, Quiet Determination`,
  MYSTICALITY: $effects`Up To 11, Quiet Judgement`,
  MOXIE: $effects`Disco Fever, Quiet Desperation`,
  HP: $effects`Rage of the Reindeer, Quiet Determination`,
};

function skillBuffTasks(key: keyof typeof SKILL_BUFFS): Task[] {
  return [...SKILL_BUFFS[key].map(skillTask), restore(SKILL_BUFFS[key])];
}

const Muscle: CSQuest = {
  name: "Muscle",
  type: "SERVICE",
  test: CommunityService.Muscle,
  modifiers: ["Muscle", "Muscle Percent"],
  turnsSpent: 0,
  maxTurns: 1,
  outfit: () => ({
    modifier: ["Muscle", "Muscle Percent"].join(","),
    familiar: $familiar`Left-Hand Man`,
    modes: { retrocape: ["vampire", "thrill"] },
  }),
  tasks: [
    {
      name: "Make & Use Oil",
      completed: () => have($effect`Expert Oiliness`),
      ready: () => have($item`cherry`),
      do: (): void => {
        if (!have($item`oil of expertise`)) {
          create(1, $item`oil of expertise`);
        }
        if (have($item`oil of expertise`)) {
          use(1, $item`oil of expertise`);
        }
      },
      limit: { tries: 1 },
    },
    {
      name: "Make & Use Philter",
      completed: () => have($effect`Phorcefullness`),
      ready: () => have($item`lemon`),
      do: (): void => {
        if (!have($item`philter of phorce`)) {
          create(1, $item`philter of phorce`);
        }
        if (have($item`philter of phorce`)) {
          use(1, $item`philter of phorce`);
        }
      },
      limit: { tries: 1 },
    },
    ...skillBuffTasks("MUSCLE"),
    aprilShieldTask($skill`Patience of the Tortoise`),
    aprilShieldTask($skill`Disco Aerobics`),
    {
      name: "Go Get 'Em, Tiger!",
      completed: () => have($effect`Go Get 'Em, Tiger!`),
      do: (): void => {
        const balm = $item`Ben-Gal™ Balm`;
        if (!have(balm)) buy(1, balm);
        use(1, balm);
      },
    },
  ],
};

const Mysticality: CSQuest = {
  name: "Mysticality",
  type: "SERVICE",
  test: CommunityService.Mysticality,
  modifiers: ["Mysticality", "Mysticality Percent"],
  turnsSpent: 0,
  maxTurns: 1,
  tasks: [
    songTask($effect`The Magical Mojomuscular Melody`, $effect`Ur-Kel's Aria of Annoyance`),
    ...skillBuffTasks("MYSTICALITY"),
    aprilShieldTask($skill`Manicotti Meditation`),
    aprilShieldTask($skill`Moxie of the Mariachi`),
  ],
  outfit: () => ({
    modifier: ["Mysticality", "Mysticality Percent"].join(","),
    familiar: $familiar`Left-Hand Man`,
    modes: { retrocape: ["heck", "thrill"] },
  }),
};

const Moxie: CSQuest = {
  name: "Moxie",
  type: "SERVICE",
  test: CommunityService.Moxie,
  modifiers: ["Moxie", "Moxie Percent"],
  turnsSpent: 0,
  maxTurns: 1,
  outfit: () => ({
    modifier: ["Moxie", "Moxie Percent"].join(","),
    familiar: $familiar`Left-Hand Man`,
    modes: { retrocape: ["robot", "thrill"] },
  }),
  tasks: [
    ...skillBuffTasks("MOXIE"),
    aprilShieldTask($skill`Seal Clubbing Frenzy`),
    aprilShieldTask($skill`Sauce Contemplation`),
    ...$items`runproof mascara`.map(potionTask),
    beachTask($effect`Pomp & Circumsands`),
    {
      name: "Butt-Rock Hair",
      completed: () => have($effect`Butt-Rock Hair`),
      do: (): void => {
        const spray = $item`hair spray`;
        if (!have(spray)) buy(1, spray);
        use(1, spray);
      },
    },
    {
      name: "Pocket Maze (maybe)",
      ready: () => have($item`pocket maze`),
      completed: () => (myBuffedstat($stat`Moxie`) - myBasestat($stat`Moxie`)) / 30 >= 59,
      do: (): void => {
        use(1, $item`pocket maze`);
      }
    }
  ],
};

const Hitpoints: CSQuest = {
  name: "Hitpoints",
  type: "SERVICE",
  test: CommunityService.HP,
  turnsSpent: 0,
  maxTurns: 1,
  modifiers: ["Maximum HP", "Maximum HP Percent"],
  outfit: () => ({
    modifier: ["Maximum HP", "Maximum HP Percent"].join(","),
    familiar: $familiar`Left-Hand Man`,
  }),
  tasks: [...skillBuffTasks("HP")],
};

export { Muscle, Mysticality, Moxie, Hitpoints };
