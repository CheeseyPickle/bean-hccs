import {
  availableAmount,
  cliExecute,
  eat,
  getDwelling,
  handlingChoice,
  myHp,
  myMaxhp,
  runChoice,
  totalFreeRests,
  useFamiliar,
  useSkill,
  visitUrl,
} from "kolmafia";
import {
  $effect,
  $effects,
  $familiar,
  $item,
  $location,
  $monster,
  $skill,
  CombatLoversLocket,
  CommunityService,
  ensureEffect,
  get,
  have,
  Latte,
  set,
  SongBoom,
} from "libram";

import { CSStrategy, Macro } from "./combatMacros";
import { beachTask, buskTasks, famPool, potionTask, restore, skillTask, songTask } from "./commons";
import { CSQuest } from "./engine";
import { advMacro, ensureMp, peridotMacro } from "./lib";
import { chooseBestFamiliar, uniform } from "./outfit";

const buffs = $effects`Carol of the Bulls, Rage of the Reindeer, Scowl of the Auk, Tenacity of the Snapper, Disdain of the War Snapper, Bloodbathed, Song of the North`;

const Weapon: CSQuest = {
  name: "Weapon Damage",
  type: "SERVICE",
  test: CommunityService.WeaponDamage,
  modifiers: ["Weapon Damage", "Weapon Damage Percent"],
  outfit: () => {
    return {
      modifier: ["Weapon Damage", "Weapon Damage Percent"].join(","),
      familiar: $familiar`Left-Hand Man`,
    };
  },
  turnsSpent: 0,
  maxTurns: 1,
  tasks: [
    {
      // Get this before HP is nerfed by Cowrruption
      name: "Deep Dark Visions",
      completed: () => have($effect`Visions of the Deep Dark Deeps`),
      do: (): void => {
        while (myHp() < myMaxhp()) {
          ensureMp(20);
          useSkill(1, $skill`Cannelloni Cocoon`);
        }
        ensureMp(100);
        useSkill(1, $skill`Deep Dark Visions`);
      },
      outfit: {
        modifier: "10 spooky res, 10 cold res, HP",
        familiar: $familiar`Exotic Parrot`,
      },
    },
    ...buffs.map(skillTask),
    restore(buffs),
    skillTask($effect`Frenzied, Bloody`),
    songTask($effect`Jackasses' Symphony of Destruction`, $effect`Ode to Booze`),
    beachTask($effect`Lack of Body-Building`),
    famPool(),
    {
      name: "Heartstone: get M",
      ready: () =>
        !have($effect`Feeling Lost`) &&
        (get("heartstoneLetters") === "" || get("heartstoneLetters").length === 4),
      completed: () => get("heartstoneLetters") === "M" || have($effect`Medieval Mage Mayhem`),
      do: () => {
        peridotMacro(
          $location`An Unusually Quiet Barroom Brawl`,
          $monster`gator-human hybrid`,
          Macro.skill($skill`Steal Monster's Heart`)
            .easyFight()
            .trySkill($skill`Heartstone: %kill`)
            .skill($skill`Stuffed Mortar Shell`)
            .trySkillRepeat($skill`Saucestorm`)
            .attack()
            .repeat(),
        );
      },
      outfit: () => ({
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        ...chooseBestFamiliar(true),
      }),
    },
    {
      name: "Heartstone: get MA",
      ready: () => !have($effect`Feeling Lost`) && get("heartstoneLetters") === "M",
      completed: () => get("heartstoneLetters") === "MA" || have($effect`Medieval Mage Mayhem`),
      do: () => {
        if (get("_latteBanishUsed")) {
          Latte.fill("pumpkin", "cinnamon", "vanilla");
        }

        advMacro(
          $location`Noob Cave`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Throw Latte on Opponent`),
        );
      },
      outfit: () => ({
        offhand: $item`latte lovers member's mug`,
        acc1: $item`Heartstone`,
        // Random accessories to prevent peridot from being equipped
        acc2: $item`astral belt`,
        acc3: $item`backup camera`,
        ...chooseBestFamiliar(false),
      }),
    },
    {
      name: "Steal from furious giant cow and Run Away",
      ready: () => get("heartstoneLetters") === "MA",
      completed: () => have($item`corrupted marrow`) || have($effect`Cowrruption`),
      do: (): void => {
        CombatLoversLocket.reminisce($monster`furious giant cow`);
        if (handlingChoice()) runChoice(-1);
      },
      outfit: () =>
        uniform({
          changes: {
            back: $item`unwrapped knock-off retro superhero cape`,
            offhand: $item`Roman Candelabra`,
            acc1: $item`Heartstone`,
            modes: {
              retrocape: ["heck", "hold"],
            },
          },
        }),
      post: (): void => {
        const ungId = $monster`furious giant cow`.id.toFixed(0);
        const locketIdStrings = get("_locketMonstersFought")
          .split(",")
          .map((x) => x.trim())
          .filter((x) => x.length > 0);
        if (!locketIdStrings.includes(ungId)) {
          locketIdStrings.push(ungId);
          set("_locketMonstersFought", locketIdStrings.join(","));
        }
      },
      combat: new CSStrategy(() =>
        Macro.skill($skill`Perpetrate Mild Evil`)
          .skill($skill`Steal Monster's Heart`)
          .skill($skill`Blow the Green Candle!`),
      ),
    },
    {
      name: "Heartstone: Medieval MAGE Mayhem",
      ready: () => !have($effect`Feeling Lost`) && get("heartstoneLetters") === "MAG",
      completed: () => have($effect`Medieval Mage Mayhem`),
      do: () => {
        if (get("_latteBanishUsed")) {
          Latte.fill("pumpkin", "cinnamon", "vanilla");
        }

        peridotMacro(
          $location`The Edge of the Swamp`,
          $monster`swamp entity`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Throw Latte on Opponent`),
        );
      },
      outfit: () => ({
        offhand: $item`latte lovers member's mug`,
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        ...chooseBestFamiliar(false),
      }),
    },
    {
      name: "Heartstone: get U",
      ready: () =>
        !have($effect`Feeling Lost`) &&
        (get("heartstoneLetters") === "" || get("heartstoneLetters").length === 4),
      completed: () => get("heartstoneLetters") === "U" || have($effect`Spit Upon`),
      do: () => {
        peridotMacro(
          $location`The Overgrown Lot`,
          $monster`malt liquor golem`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Reflex Hammer`),
        );
      },
      outfit: () => ({
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        acc3: $item`Lil' Doctor™ bag`,
        ...chooseBestFamiliar(false),
      }),
    },
    {
      name: "Heartstone: get UP",
      ready: () => !have($effect`Feeling Lost`) && get("heartstoneLetters") === "U",
      completed: () => get("heartstoneLetters") === "UP" || have($effect`Spit Upon`),
      do: () => {
        if (get("_latteBanishUsed")) {
          Latte.fill("pumpkin", "cinnamon", "vanilla");
        }

        peridotMacro(
          $location`The Obligatory Pirate's Cove`,
          $monster`sassy pirate`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Throw Latte on Opponent`),
        );
      },
      outfit: () => ({
        offhand: $item`latte lovers member's mug`,
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        ...chooseBestFamiliar(false),
      }),
    },
    {
      name: "Heartstone: get UPO",
      ready: () => !have($effect`Feeling Lost`) && get("heartstoneLetters") === "UP",
      completed: () => get("heartstoneLetters") === "UPO" || have($effect`Spit Upon`),
      do: () => {
        peridotMacro(
          $location`The Haunted Pantry`,
          $monster`undead elbow macaroni`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Reflex Hammer`),
        );
      },
      outfit: () => ({
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        acc3: $item`Lil' Doctor™ bag`,
        ...chooseBestFamiliar(false),
      }),
    },
    {
      name: "Heartstone: spit UPON",
      ready: () => !have($effect`Feeling Lost`) && get("heartstoneLetters") === "UPO",
      completed: () => have($effect`Spit Upon`),
      do: () => {
        peridotMacro(
          $location`The Haiku Dungeon`,
          $monster`ancient insane monk`,
          Macro.skill($skill`Steal Monster's Heart`).skill($skill`Reflex Hammer`),
        );
      },
      outfit: () => ({
        acc1: $item`Peridot of Peril`,
        acc2: $item`Heartstone`,
        acc3: $item`Lil' Doctor™ bag`,
        ...chooseBestFamiliar(false),
      }),
    },
    ...buskTasks(
      1,
      $item`prismatic beret`,
      $item`witch's bra`,
      $item`Great Wolf's beastly trousers`,
    ), // Cold Throat (100 % spell dmg), Down with Chow (10 fam weight, useful eventually)
    ...buskTasks(
      2,
      $item`prismatic beret`,
      $item`makeshift garbage shirt`,
      $item`alpha-mail pants`,
    ), // Sparkly (200 % spell dmg)
    ...buskTasks(3, $item`prismatic beret`, $item`makeshift garbage shirt`, $item`troutpiece`), // Feline Ferocity (100 % weapon dmg)
    ...buskTasks(4, $item`prismatic beret`, $item`Jurassic Parka`, $item`chain-mail monokini`), // Nigh-Invincible (100 % weapon & spell dmg)
    {
      name: "Pyramid Power",
      ready: () =>
        totalFreeRests() > get("timesRested") &&
        getDwelling() === $item`BRICKO pyramid` &&
        get("_pyramidRestEffectsGained") < 3,
      completed: () => have($effect`Pyramid Power`),
      do: () => {
        useFamiliar($familiar`Skeleton of Crimbo Past`);
        visitUrl("campground.php?action=rest");
      },
      limit: { tries: 1 },
    },
    potionTask($item`corrupted marrow`),
    {
      name: "Swagger",
      completed: () => get("_bowleggedSwaggerUsed"),
      do: () => useSkill($skill`Bow-Legged Swagger`),
    },
    {
      name: "Songboom",
      completed: () => SongBoom.song() === "These Fists Were Made for Punchin'",
      do: () => SongBoom.setSong("These Fists Were Made for Punchin'"),
    },
    {
      name: "Twinkly Weapon",
      ready: () => availableAmount($item`twinkly nuggets`) > 0,
      completed: () => have($effect`Twinkly Weapon`),
      do: () => ensureEffect($effect`Twinkly Weapon`),
    },
    {
      name: "Yeg's Toothbrush",
      ready: () => !get("_cargoPocketEmptied"),
      completed: () => have($item`Yeg's Motel toothbrush`) || have($effect`Rictus of Yeg`),
      do: () => cliExecute("cargo 284"),
    },
    potionTask($item`Yeg's Motel toothbrush`),
    {
      name: "Glass of Raw Eggs",
      ready: () => availableAmount($item`glass of raw eggs`) > 0,
      completed: () => have($effect`Boxing Day Breakfast`),
      do: () => eat(1, $item`glass of raw eggs`),
    },
    potionTask($item`wasabi marble soda`),
  ],
};

export default Weapon;
