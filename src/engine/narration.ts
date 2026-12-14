import { CombatMode, GameState, LocalizedText, ScoundrelCard, Suit } from './types';

export interface PrisonerInfo {
  value: number;
  gender: 'm' | 'f';
  isFemale: boolean;
  title: LocalizedText;
  phraseName: LocalizedText;
  defArticlePt: 'o' | 'a';
  gameOverQuote: LocalizedText;
}

/**
 * Potions 6♥ through 10♥ represent liberated prisoners who reward the Scoundrel with potions.
 */
export const PRISONERS_BY_VALUE: Record<number, PrisonerInfo> = {
  6: {
    value: 6,
    gender: 'm',
    isFemale: false,
    title: { pt: 'Jovem Monge', en: 'Young Monk' },
    phraseName: { pt: 'jovem monge', en: 'young monk' },
    defArticlePt: 'o',
    gameOverQuote: {
      pt: 'Você resgatou o jovem monge! (6♥️) Um dia, ele voltará para buscar o seu cadáver. ☠️',
      en: 'You rescued the young monk! (6♥️) One day, he will return to collect your corpse. ☠️',
    },
  },
  7: {
    value: 7,
    gender: 'f',
    isFemale: true,
    title: { pt: 'Donzela do Reino', en: 'Maiden of the Realm' },
    phraseName: { pt: 'donzela do Reino', en: 'maiden of the Realm' },
    defArticlePt: 'a',
    gameOverQuote: {
      pt: 'Você resgatou a donzela do Reino! (7♥️) Ela se casará com alguém com mais... vida. 🪾',
      en: 'You rescued the maiden of the Realm! (7♥️) She will marry someone with a bit more... life. 🪾',
    },
  },
  8: {
    value: 8,
    gender: 'm',
    isFemale: false,
    title: { pt: 'Capitão da Guarda', en: 'Captain of the Guard' },
    phraseName: { pt: 'Capitão da Guarda', en: 'Captain of the Guard' },
    defArticlePt: 'o',
    gameOverQuote: {
      pt: 'Você resgatou o Capitão da Guarda! (8♥️) Com você morto, a viúva vai ficar muito feliz. 🪦',
      en: 'You rescued the Captain of the Guard! (8♥️) With you dead, his widow will be thrilled. 🪦',
    },
  },
  9: {
    value: 9,
    gender: 'f',
    isFemale: true,
    title: { pt: 'Suma Sacerdotisa', en: 'High Priestess' },
    phraseName: { pt: 'suma sacerdotisa', en: 'high priestess' },
    defArticlePt: 'a',
    gameOverQuote: {
      pt: 'Você salvou a suma sacerdotisa! (9♥️) Você vai ganhar uma estátua. 🗿',
      en: 'You saved the high priestess! (9♥️) They will build you a statue. 🗿',
    },
  },
  10: {
    value: 10,
    gender: 'f',
    isFemale: true,
    title: { pt: 'Maga da Fênix', en: 'Phoenix Mage' },
    phraseName: { pt: 'Maga da Fênix', en: 'Phoenix Mage' },
    defArticlePt: 'a',
    gameOverQuote: {
      pt: 'A Maga da Fênix está livre! (10♥️) Uma beldade dessas e você num caixão. ⚰️',
      en: 'The Phoenix Mage is free! (10♥️) A beauty like that, and here you are in a coffin. ⚰️',
    },
  },
};

export function isPrisonerPotion(card: ScoundrelCard): boolean {
  return card.category === 'potion' && card.suit === 'hearts' && card.value >= 6 && card.value <= 10;
}

export function getPrisonerInfo(card: ScoundrelCard): PrisonerInfo | null {
  if (!isPrisonerPotion(card)) return null;
  return PRISONERS_BY_VALUE[card.value] ?? null;
}

/**
 * Returns the highest-value prisoner potion cards (6♥–10♥) in a card list.
 */
export function findTopPrisonerPotions(
  cards: readonly ScoundrelCard[],
  limit = 1
): ScoundrelCard[] {
  return cards
    .filter(isPrisonerPotion)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

/**
 * Finds the highest-value prisoner (6♥–10♥) rescued by the player during the current run.
 * Every resolved potion card is moved to `state.discard`, so inspecting `discard` reflects
 * all rescued prisoners reliably.
 */
export function findHighestRescuedPrisoner(state: GameState): ScoundrelCard | null {
  const rescued = findTopPrisonerPotions(state.discard, 1);
  return rescued[0] ?? null;
}

const FEMININE_CARD_IDS = new Set<string>([
  // Monsters (Clubs feminine variants + Spades Vampire Queen)
  'clubs-2',
  'clubs-3',
  'clubs-4',
  'clubs-5',
  'clubs-6',
  'clubs-7',
  'clubs-8',
  'clubs-9',
  'clubs-10',
  'clubs-11',
  'clubs-12',
  'spades-12',
  'clubs-14',
  // Weapons
  'diamonds-2',
  'diamonds-3',
  'diamonds-6',
  'diamonds-7',
  'diamonds-8',
  'diamonds-10',
  // Potions (2–5)
  'hearts-3',
  'hearts-4',
]);

const FEMALE_CHARACTER_MONSTER_IDS = new Set<string>([
  'clubs-3', // Goblina Saqueadora
  'clubs-4', // Hobgoblina Guerreira
  'clubs-5', // Dama Esqueleto
  'clubs-6', // Estriga Carniceira
  'clubs-7', // Ogra das Pedras
  'clubs-8', // Banshee das Cinzas
  'clubs-9', // Trola das Cavernas
  'clubs-10', // Súcubo Guardiã
  'clubs-11', // Feiticeira Lich
  'clubs-12', // Rainha Vampira Carmesim
  'spades-12', // Rainha Vampira Noturna
  'clubs-14', // Dragoa das Cinzas
]);

const VEGETARIAN_KICK_MONSTER_IDS = new Set<string>([
  'clubs-6',
  'spades-6',
  'clubs-7',
  'spades-7',
  'clubs-9',
  'spades-9',
  'clubs-12',
  'spades-12',
  'clubs-13',
  'spades-13',
]);

export function isFemaleCharacterCard(card: ScoundrelCard): boolean {
  if (card.category === 'monster') {
    return FEMALE_CHARACTER_MONSTER_IDS.has(card.id);
  }
  const prisoner = getPrisonerInfo(card);
  return Boolean(prisoner?.isFemale);
}

export function hasFemaleCharacterInRoom(room: readonly ScoundrelCard[]): boolean {
  return room.some(isFemaleCharacterCard);
}

function getCardGenderPt(card: ScoundrelCard): 'm' | 'f' {
  return FEMININE_CARD_IDS.has(card.id) ? 'f' : 'm';
}

function getSuitEmoji(suit: Suit): string {
  switch (suit) {
    case 'clubs':
      return '♣️';
    case 'spades':
      return '♠️';
    case 'diamonds':
      return '♦️';
    case 'hearts':
      return '♥️';
  }
}

function formatCardTag(card: ScoundrelCard): string {
  return `(${card.rankLabel}${getSuitEmoji(card.suit)})`;
}

function getEnIndefArticle(noun: string): 'a' | 'an' {
  return /^[aeiou]/i.test(noun.trim()) ? 'an' : 'a';
}

function toLowerPtCardName(name: string): string {
  return name.toLocaleLowerCase('pt-BR');
}

let lastPickedKey: string | null = null;

function pickVaried<T>(items: readonly T[], keyOf: (item: T, idx: number) => string): T {
  if (items.length <= 1) return items[0];
  const candidates = items
    .map((item, idx) => ({ item, key: keyOf(item, idx) }))
    .filter((entry) => entry.key !== lastPickedKey);
  const pool = candidates.length > 0 ? candidates : items.map((item, idx) => ({ item, key: keyOf(item, idx) }));
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  lastPickedKey = chosen.key;
  return chosen.item;
}

const WEAPON_VERBS: LocalizedText[] = [
  { pt: 'Você obteve', en: 'You obtained' },
  { pt: 'Você conseguiu', en: 'You acquired' },
  { pt: 'Você empunhou', en: 'You drew' },
  { pt: 'Você encontrou', en: 'You found' },
];

const COMMON_POTION_VERBS: LocalizedText[] = [
  { pt: 'Você obteve', en: 'You obtained' },
  { pt: 'Você conseguiu', en: 'You found' },
  { pt: 'Você bebeu', en: 'You drank' },
];

const PRISONER_VERBS: LocalizedText[] = [
  { pt: 'Você salvou', en: 'You saved' },
  { pt: 'Você resgatou', en: 'You rescued' },
  { pt: 'Você libertou', en: 'You freed' },
];

const ARMED_BASE_VERBS: LocalizedText[] = [
  { pt: 'Você derrotou', en: 'You defeated' },
  { pt: 'Você matou', en: 'You slew' },
  { pt: 'Você venceu', en: 'You vanquished' },
  { pt: 'Você abateu', en: 'You struck down' },
];

function getArmedFlavorVerbs(card: ScoundrelCard): LocalizedText[] {
  switch (card.value) {
    case 2:
      return [{ pt: 'Você fatiou', en: 'You sliced through' }];
    case 3:
    case 4:
      return [{ pt: 'Você despachou', en: 'You dispatched' }];
    case 5:
      return [
        { pt: 'Você desmontou', en: 'You dismantled' },
        { pt: 'Você desmontou', en: 'You dismantled' },
      ];
    case 6:
      return [
        { pt: 'Você destrinchou', en: 'You carved up' },
        { pt: 'Você destrinchou', en: 'You carved up' },
      ];
    case 7:
    case 9:
      return [
        { pt: 'Você derrubou', en: 'You toppled' },
        { pt: 'Você destrinchou', en: 'You cleaved through' },
      ];
    case 8:
      return [{ pt: 'Você dissipou', en: 'You banished' }];
    default:
      return [
        { pt: 'Você subjugou', en: 'You subdued' },
        { pt: 'Você aniquilou', en: 'You annihilated' },
      ];
  }
}

const STANDARD_FLEE_LINES: LocalizedText[] = [
  {
    pt: 'Você correu desembestadamente, feito um javali.',
    en: 'You bolted headlong out of there like a wild boar.',
  },
  {
    pt: 'Sebo nas canelas!',
    en: 'Heels on fire — run for it!',
  },
  {
    pt: 'Mas como você corre fofo!',
    en: 'My, how adorably you sprint!',
  },
  {
    pt: 'Antes vivo do que mal almoçado.',
    en: "Better alive than someone's lunch.",
  },
];

const FEMALE_PRESENCE_FLEE_LINES: LocalizedText[] = [
  {
    pt: 'Até que ela era bem bonitinha. Mais tarde a gente volta.',
    en: "She was actually kind of cute. We'll come back later.",
  },
  {
    pt: 'Agora você deu pra fugir de mulher?',
    en: 'Running away from a woman now, are we?',
  },
  {
    pt: 'Isso, corre! Eu também prefiro a minha cabeça em cima do pescoço.',
    en: 'Yeah, run! I prefer my head on top of my shoulders too.',
  },
];

export interface BattleNarration {
  id: number;
  text: LocalizedText;
  tone: 'monster' | 'barehanded' | 'weapon' | 'potion' | 'flee';
}

let narrationCounter = 0;

/**
 * Generates the mid-table battle/action narration phrase whenever a card is activated.
 * Supports lightweight `**bold**` markers rendered safely in JSX.
 */
export function buildCardActionNarration(
  card: ScoundrelCard,
  options: {
    combatMode: CombatMode | null;
    potionWasted?: boolean;
  }
): BattleNarration {
  narrationCounter += 1;
  const tag = formatCardTag(card);
  const genderPt = getCardGenderPt(card);
  const indefPt = genderPt === 'f' ? 'uma' : 'um';
  const defPt = genderPt === 'f' ? 'a' : 'o';
  const lowerPt = toLowerPtCardName(card.name.pt);
  const enName = card.name.en;
  const enIndef = getEnIndefArticle(enName);

  // 1. Weapon
  if (card.category === 'weapon') {
    const verb = pickVaried(WEAPON_VERBS, (v) => `weapon:${v.pt}`);
    return {
      id: narrationCounter,
      tone: 'weapon',
      text: {
        pt: `${verb.pt} ${indefPt} **${lowerPt}**. ${tag}`,
        en: `${verb.en} ${enIndef} **${enName}**. ${tag}`,
      },
    };
  }

  // 2. Potion
  if (card.category === 'potion') {
    const prisoner = getPrisonerInfo(card);
    if (prisoner) {
      const rewardPt = `**${card.name.pt}: ${card.subtitle.pt.toLocaleLowerCase('pt-BR')}**`;
      const rewardEn = `**${card.name.en}: ${card.subtitle.en.toLowerCase()}**`;
      const wastedSuffixPt = options.potionWasted ? ', mas sem cura extra' : '';
      const wastedSuffixEn = options.potionWasted ? ', though without extra healing' : '';

      const templates: Array<{ key: string; text: LocalizedText }> = PRISONER_VERBS.map((verb) => ({
        key: `prisoner:${verb.pt}`,
        text: {
          pt: `${verb.pt} ${prisoner.defArticlePt} **${prisoner.phraseName.pt}** e recebeu ${rewardPt} ${tag}${wastedSuffixPt}.`,
          en: `${verb.en} the **${prisoner.phraseName.en}** and received ${rewardEn} ${tag}${wastedSuffixEn}.`,
        },
      }));

      if (card.value === 10) {
        templates.push({
          key: 'prisoner:phoenix-free',
          text: {
            pt: `A **${prisoner.phraseName.pt}** está livre e lhe entregou ${rewardPt} ${tag}${wastedSuffixPt}.`,
            en: `The **${prisoner.phraseName.en}** is free and gifted you ${rewardEn} ${tag}${wastedSuffixEn}.`,
          },
        });
      }

      const chosen = pickVaried(templates, (t) => t.key);
      return {
        id: narrationCounter,
        tone: 'potion',
        text: chosen.text,
      };
    }

    const verb = pickVaried(COMMON_POTION_VERBS, (v) => `potion:${v.pt}`);
    return {
      id: narrationCounter,
      tone: 'potion',
      text: {
        pt: options.potionWasted
          ? `${verb.pt} ${indefPt} **${lowerPt}**, mas já usou poção nesta sala. ${tag}`
          : `${verb.pt} ${indefPt} **${lowerPt}**. ${tag}`,
        en: options.potionWasted
          ? `${verb.en} ${enIndef} **${enName}**, but already drank a potion this room. ${tag}`
          : `${verb.en} ${enIndef} **${enName}**. ${tag}`,
      },
    };
  }

  // 3. Monster — Barehanded ([D]esarmado / Porrada!)
  if (options.combatMode === 'barehanded') {
    const barehandedTemplates: Array<{ key: string; text: LocalizedText }> = [
      {
        key: 'bare:porrada',
        text: {
          pt: `Você meteu a porrada em ${indefPt} **${lowerPt}**. ${tag}`,
          en: `You beat the stuffing out of ${enIndef} **${enName}**. ${tag}`,
        },
      },
      {
        key: 'bare:braco',
        text: {
          pt: `Você saiu no braço com ${indefPt} **${lowerPt}**. ${tag}`,
          en: `You wrestled barehanded with ${enIndef} **${enName}**. ${tag}`,
        },
      },
      {
        key: 'bare:mao',
        text: {
          pt: `Você saiu na mão com ${indefPt} **${lowerPt}**. ${tag}`,
          en: `You threw hands with ${enIndef} **${enName}**. ${tag}`,
        },
      },
    ];

    if (VEGETARIAN_KICK_MONSTER_IDS.has(card.id)) {
      const enPronoun = isFemaleCharacterCard(card) ? 'she' : 'he';
      const vegetarianEntry = {
        key: 'bare:chutou',
        text: {
          pt:
            card.id === 'clubs-6'
              ? `Você chutou a **Estriga Carniceira** ${tag} até ela virar vegetariana.`
              : `Você chutou ${defPt} **${card.name.pt}** ${tag} até ${
                  genderPt === 'f' ? 'ela virar vegetariana' : 'ele virar vegetariano'
                }.`,
          en: `You kicked the **${enName}** ${tag} until ${enPronoun} turned vegetarian.`,
        },
      };
      barehandedTemplates.push(vegetarianEntry);
      if (card.id === 'clubs-6') {
        barehandedTemplates.push(vegetarianEntry);
      }
    }

    const chosen = pickVaried(barehandedTemplates, (t) => t.key);
    return {
      id: narrationCounter,
      tone: 'barehanded',
      text: chosen.text,
    };
  }

  // 4. Monster — Armed combat
  const verbPool = [...ARMED_BASE_VERBS, ...getArmedFlavorVerbs(card)];
  const verb = pickVaried(verbPool, (v) => `armed:${v.pt}`);
  return {
    id: narrationCounter,
    tone: 'monster',
    text: {
      pt: `${verb.pt} ${indefPt} **${lowerPt}**. ${tag}`,
      en: `${verb.en} ${enIndef} **${enName}**. ${tag}`,
    },
  };
}

/**
 * Generates a flee narration phrase, reacting specially if any female character
 * (high female prisoners or female villains) is present in the room being fled.
 */
export function buildFleeNarration(room: readonly ScoundrelCard[]): BattleNarration {
  narrationCounter += 1;
  const hasFemale = hasFemaleCharacterInRoom(room);
  const pool = hasFemale ? FEMALE_PRESENCE_FLEE_LINES : STANDARD_FLEE_LINES;
  const chosen = pickVaried(pool, (line, idx) => `flee:${hasFemale ? 'f' : 's'}:${idx}:${line.pt}`);

  return {
    id: narrationCounter,
    tone: 'flee',
    text: chosen,
  };
}
