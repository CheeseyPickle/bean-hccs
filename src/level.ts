import { OutfitSpec, Task } from "grimoire-kolmafia";
import {
  buy,
  chew,
  cliExecute,
  create,
  eat,
  haveEffect,
  mpCost,
  myAdventures,
  myBasestat,
  myHp,
  myMaxhp,
  myMp,
  numericModifier,
  runChoice,
  Skill,
  toEffect,
  totalFreeRests,
  totalTurnsPlayed,
  use,
  useSkill,
  visitUrl,
} from "kolmafia";
import {
  $coinmaster,
  $effect,
  $familiar,
  $item,
  $items,
  $location,
  $monster,
  $skill,
  $skills,
  $stat,
  AutumnAton,
  CommunityService,
  get,
  have,
  MayamCalendar,
  PeridotOfPeril,
  TrainSet,
} from "libram";

import { CSStrategy, Macro } from "./combatMacros";
import { aprilShieldTask, beachTask, potionTask, skillTask } from "./commons";
import { CSQuest } from "./engine";
import { peridotMacro, sausageFightGuaranteed } from "./lib";
import { chooseBestFamiliar, levelUniform, uniform } from "./outfit";

const levellingComplete =
  myBasestat($stat`Muscle`) >= 210 && get("_neverendingPartyFreeTurns") >= 10;
let lovePotionConsidered = false;

const foldshirt = (): void => {
  if (!have($item`makeshift garbage shirt`)) cliExecute("fold makeshift garbage shirt");
};

const famWeightSkills = $skills`Blood Bond, Leash of Linguini, Empathy of the Newt, Only Dogs Love a Drunken Sailor`;

const coldResSkills = $skills`Feel Peaceful, Elemental Saucesphere, Scarysauce, Astral Shell`;

const expSkills = $skills`Ur-Kel's Aria of Annoyance, Drescher's Annoying Noise, Pride of the Puffin, Carol of the Thrills`;

const otherBuffs = $skills`Blood Bubble, Carol of the Hells, Sauce Monocle, Ghostly Shell, Singer's Faithful Ocelot, BCZ: Dial it up to 11`;

const musBuffs = $skills`Get Big, Stevedave's Shanty of Superiority, Feel Excitement, Song of Bravado, Heartstone: %buff, Quiet Determination, Rage of the Reindeer, The Power Ballad of the Arrowsmith`;

const CastSkills = (skillz: Skill[]): Task[] =>
  skillz
    .map((s) => ({
      name: s.name,
      ready: () => myMp() >= mpCost(s),
      do: (): void => {
        useSkill(s);
      },
      completed: () => (s.buff ? have(toEffect(s)) : s.timescast > 0),
    }))
    .map((task) => ({
      ...task,
      outfit: () =>
        uniform({
          changes: {
            offhand: $item`Abracandalabra`,
            pants: $item`Cargo Cultist Shorts`,
            familiar: $familiar`Left-Hand Man`,
            famequip: $item`unbreakable umbrella`,
          },
        }),
    }));

const lovePotion = $item`Love Potion #XYZ`;
const loveEffect = $effect`Tainted Love Potion`;
const Level: CSQuest = {
  type: "MISC",
  name: "Level",
  completed: () => levellingComplete || CommunityService.Moxie.isDone(),
  tasks: [
    {
      name: "Maintain HP",
      ready: () => myHp() < 0.8 * myMaxhp(),
      completed: () => myHp() > 0.8 * myMaxhp(),
      do: (): void => {
        if (get("_hotTubSoaks") < 5 && myMp() < 100) cliExecute("hottub");
        else useSkill($skill`Cannelloni Cocoon`);
      },
    },
    {
      name: "Set up trainset",
      ready: () => get("lastTrainsetConfiguration") < 0,
      completed: () => get("lastTrainsetConfiguration") >= 0,
      do: (): void => {
        // Base configuration of trainset
        const baseTrainConfig = [
          TrainSet.Station.TOWER_SEWAGE,
          TrainSet.Station.COAL_HOPPER,
          TrainSet.Station.BRAWN_SILO,
          TrainSet.Station.WATER_BRIDGE,
          TrainSet.Station.VIEWING_PLATFORM,
          TrainSet.Station.GAIN_MEAT,
          TrainSet.Station.GRAIN_SILO,
          TrainSet.Station.CANDY_FACTORY,
        ];

        // Rotate configuration due to turns spent before
        const offset = get("trainsetPosition") % 8;
        const realTrainConfig: TrainSet.Station[] = [];
        for (let i = 0; i < 8; i++) {
          const newPos = (i + offset) % 8;
          realTrainConfig[newPos] = baseTrainConfig[i];
        }

        TrainSet.setConfiguration(realTrainConfig as TrainSet.Cycle);
      },
    },
    {
      name: "That's Just Cloud Talk, Man",
      completed: () => !!get("_campAwayCloudBuffs"),
      do: () => visitUrl("place.php?whichplace=campaway&action=campaway_sky"),
    },
    {
      name: "abstraction: purpose",
      ready: () => have($item`abstraction: purpose`),
      completed: () => have($effect`Purpose`),
      do: () => chew(1, $item`abstraction: purpose`),
    },
    {
      name: "Go to Nellyville",
      ready: () => have($item`Charter: Nellyville`),
      completed: () => have($effect`Hot in Herre`),
      do: () => use(1, $item`Charter: Nellyville`),
    },
    {
      name: "April Shower",
      completed: () => get("_aprilShower"),
      do: () => cliExecute("shower warm"),
    },
    {
      name: "Daycare Scavenge",
      completed: () => get("_daycareGymScavenges") > 0,
      do: () => cliExecute("daycare scavenge free"),
    },
    {
      name: "Smile of Lyle",
      completed: () => get("_lyleFavored"),
      do: () => cliExecute("monorail buff"),
    },
    {
      name: "Telescope",
      completed: () => get("telescopeLookedHigh"),
      do: () => cliExecute("telescope look high"),
    },
    {
      name: "Go Get 'Em, Tiger!",
      completed: () => have($effect`Go Get 'Em, Tiger!`),
      do: (): void => {
        const balm = $item`Ben-Gal™ Balm`;
        if (!have(balm)) buy(1, balm);
        use(1, balm);
      },
    },
    {
      name: "Invisible Hand",
      completed: () => have($effect`Invisible Hand`),
      ready: () => have($item`invisible hand`) || have($item`Interesting Coin`, 2),
      do: (): void => {
        const hand = $item`invisible hand`;
        if (!have(hand)) buy($coinmaster`Spend your Interesting Coins`, 1, hand);
        use(1, hand);
      },
    },
    {
      name: "Glittering Eyelashes",
      completed: () => have($effect`Glittering Eyelashes`),
      do: (): void => {
        const mascara = $item`glittery mascara`;
        if (!have(mascara)) buy(1, mascara);
        use(1, mascara);
      },
    },
    ...$items`votive of confidence, natural magick candle, gummi snake`.map(potionTask),
    potionTask($item`Napalm In The Morning™ candle`),
    {
      name: "Bat Wings Rest!",
      ready: () => get("_batWingsRestUsed") < 11 && myMp() < 80,
      completed: () => myMp() >= 80,
      do: () => useSkill($skill`Rest upside down`),
      outfit: () =>
        uniform({
          changes: {
            back: $item`bat wings`,
          },
        }),
    },
    ...CastSkills(coldResSkills),
    ...CastSkills(famWeightSkills),
    aprilShieldTask($skill`Empathy of the Newt`),
    ...CastSkills(musBuffs),
    aprilShieldTask($skill`Patience of the Tortoise`),
    aprilShieldTask($skill`Disco Aerobics`),
    aprilShieldTask($skill`Manicotti Meditation`),
    aprilShieldTask($skill`Sauce Contemplation`),
    // This doesn't seem to work out of CastSkills, for some reason
    skillTask($effect`Feeling Excited`),
    {
      name: "Eat sausage",
      ready: () => have($item`magical sausage casing`),
      do: () => eat($item`magical sausage`),
      completed: () => myAdventures() > 0,
      limit: { tries: 1 },
      outfit: () =>
        uniform({
          changes: {
            modifier: "Maximum MP",
          },
        }),
    },
    {
      name: "Rest Free Restore MP!",
      ready: () => get("timesRested") < totalFreeRests() && myMp() < 80,
      completed: () => myMp() >= 80,
      do: () => cliExecute("rest free"),
    },
    beachTask($effect`You Learned Something Maybe!`),
    beachTask($effect`Lack of Body-Building`),
    {
      name: "NEP Quest",
      completed: () => get("_questPartyFair") !== "unstarted",
      do: (): void => {
        visitUrl("adventure.php?snarfblat=528");
        const choice = ["food", "booze"].includes(get("_questPartyFairQuest")) ? 1 : 2;
        runChoice(choice);
      },
    },
    {
      name: "Heartstone get V",
      completed: () => get("heartstoneLetters") === "JIV" || have($effect`[1701]Hip to the Jive`),
      ready: () =>
        get("heartstoneLetters") === "JI" &&
        PeridotOfPeril.canImperil($location`The Haunted Kitchen`),
      do: () => {
        peridotMacro(
          $location`The Haunted Kitchen`,
          $monster`possessed silverware drawer`,
          Macro.trySkill($skill`Steal Monster's Heart`).skill($skill`Throw Latte on Opponent`),
        );
      },
      outfit: () =>
        levelUniform({
          changes: {
            offhand: $item`latte lovers member's mug`,
            back: $item`unwrapped knock-off retro superhero cape`,
            acc1: $item`Peridot of Peril`,
            acc3: $item`Heartstone`,
            ...chooseBestFamiliar(false),
            modes: {
              retrocape: ["heck", "hold"],
            },
          },
        }),
    },
    {
      name: "Sausage goblin free fight",
      completed: () => totalTurnsPlayed() === get("_lastSausageMonsterTurn"),
      ready: () => sausageFightGuaranteed(),
      do: $location`Noob Cave`,
      combat: new CSStrategy(() =>
        Macro.externalIf(
          get("heartstoneLetters") === "JIV",
          Macro.if_($monster`sausage goblin`, Macro.skill($skill`Steal Monster's Heart`)),
        )
          .externalIf(haveEffect($effect`Wolfish Form`) < 1, Macro.trySkill($skill`Become a Wolf`))
          .externalIf(!get("noncombatForcerActive"), Macro.skill($skill`Launch spikolodon spikes`))
          .easyFight()
          .trySkill($skill`Heartstone: %kill`)
          .skill($skill`Stuffed Mortar Shell`)
          .trySkillRepeat($skill`Saucestorm`)
          .attack()
          .repeat(),
      ),
      outfit: () =>
        levelUniform({
          changes: {
            hat: $item`Daylight Shavings Helmet`,
            shirt: $item`Jurassic Parka`,
            offhand: $item`Kramco Sausage-o-Matic™`,
            back: $item`vampyric cloake`,
            acc3: $item`Heartstone`,
            ...chooseBestFamiliar(false),
            modes: {
              parka: "spikolodon",
            },
          },
        }),
    },
    {
      name: "NEP Mus boost",
      ready: () => get("noncombatForcerActive"),
      completed: () => have($effect`Spiced Up`),
      do: $location`The Neverending Party`,
      choices: { 1324: 2, 1325: 2 },
      limit: { tries: 1 },
      outfit: () =>
        levelUniform({
          changes: {
            acc2: $item.none,
          },
        }),
    },
    {
      name: "Ten-Percent Bonus",
      completed: () => !have($item`a ten-percent bonus`),
      do: () => use(1, $item`a ten-percent bonus`),
      outfit: () => ({
        modifier: "Muscle Experience Percent -tie",
      }),
    },
    {
      name: "Bastille",
      completed: () => get("_bastilleGames") > 0,
      do: () => cliExecute("bastille mus brutalist gesture"),
      outfit: () => ({
        modifier: "Muscle Experience Percent -tie",
      }),
    },
    {
      name: "Mouthwash",
      completed: () => !have($item`Mmm-brr! brand mouthwash`),
      do: () => use(1, $item`Mmm-brr! brand mouthwash`),
      outfit: () => ({
        modifier:
          "cold resistance, 10 Muscle Experience Percent, +switch Left-Hand Man, +switch Flame-Broiled Soul -tie",
      }),
    },
    {
      name: "Mayam Calendar Eyes & Meat",
      ready: () => MayamCalendar.available("yam4"),
      completed: () => !MayamCalendar.available("yam4"),
      do: () => MayamCalendar.submit("eye", "meat", "yam3", "yam4"),
    },
    ...CastSkills($skills`Advanced Saucecrafting, Prevent Scurvy and Sobriety`),
    {
      name: "Make & Use Philter",
      completed: () => have($effect`Phorcefullness`),
      ready: () => have($item`lemon`) && have($item`scrumptious reagent`),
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
    ...CastSkills(expSkills),
    ...CastSkills(otherBuffs),
    {
      name: "Get Love Potion",
      completed: () => $skill`Love Mixology`.timescast > 0,
      do: () => useSkill(1, $skill`Love Mixology`),
    },
    {
      name: "Consider Love Potion",
      completed: () => lovePotionConsidered,
      do: (): void => {
        visitUrl(`desc_effect.php?whicheffect=${loveEffect.descid}`);
        lovePotionConsidered = true;

        if (
          numericModifier(loveEffect, "mysticality") >= 0 &&
          numericModifier(loveEffect, "muscle") >= 0 &&
          numericModifier(loveEffect, "moxie") >= -50 &&
          numericModifier(loveEffect, "maximum hp percent") > -5 &&
          numericModifier(loveEffect, "maximum mp percent") > -15
        ) {
          use(1, lovePotion);
        }
      },
    },
    {
      name: "Lapdog",
      completed: () => get("_olympicSwimmingPool"),
      do: () => cliExecute("swim ml"),
    },
    {
      name: "Fold Shirt",
      do: foldshirt,
      completed: () => have($item`makeshift garbage shirt`),
    },
    {
      name: "Autumnaton NEP",
      ready: () =>
        AutumnAton.available() &&
        AutumnAton.availableLocations().includes($location`The Neverending Party`),
      completed: () => !AutumnAton.available(),
      do: () => {
        AutumnAton.sendTo($location`The Neverending Party`, true);
      },
    },
    {
      name: "Regular NEP",
      completed: () => get("_neverendingPartyFreeTurns") >= 10,
      do: $location`The Neverending Party`,
      outfit: (): OutfitSpec => {
        if (get("_neverendingPartyFreeTurns") > 1 && get("_feelPrideUsed") < 3)
          return levelUniform({
            changes: {
              back: $item`vampyric cloake`,
              acc1: $item`Cincho de Mayo`,
            },
          });
        else return levelUniform();
      },
      combat: new CSStrategy(() =>
        Macro.trySkill($skill`Entangling Noodles`)
          .externalIf(
            get("_neverendingPartyFreeTurns") > 1 && get("_feelPrideUsed") < 3, // make sure bowling sideways before feel pride
            Macro.trySkill($skill`Feel Pride`).trySkill($skill`Cincho: Confetti Extravaganza`),
          )
          .externalIf(haveEffect($effect`Wolfish Form`) < 1, Macro.trySkill($skill`Become a Wolf`))
          .default(true),
      ),
      choices: { [1324]: 5 },
    },
    {
      name: "Freekill NEP",
      completed: () => get("_clubEmTimeUsed") >= 5 && get("_bczSweatBulletsCasts") >= 3,
      do: $location`The Neverending Party`,
      outfit: (): OutfitSpec => {
        foldshirt();
        const killSource =
          get("_clubEmTimeUsed") < 5
            ? { weapon: $item`legendary seal-clubbing club` }
            : get("_bczSweatBulletsCasts") < 3
              ? { acc1: $item`blood cubic zirconia` }
              : {};
        const changes = {
          ...killSource,
        };
        return levelUniform({ changes });
      },
      combat: new CSStrategy(() =>
        Macro.if_($monster`sausage goblin`, Macro.default(true))
          .if_($monster`time cop`, Macro.default(true))
          .trySkill($skill`Bowl Sideways`)
          .skill($skill`Sing Along`)
          .externalIf(
            have($item`Interesting Coin`) && !get("_interestingCoinHeads"),
            Macro.item($item`Interesting Coin`),
          )
          .trySkill($skill`Club 'Em Back in Time`)
          .trySkill($skill`BCZ: Sweat Bullets`)
          .abort(),
      ),
      choices: { [1324]: 5, [1562]: 19 },
    },
  ],
};

export default Level;
