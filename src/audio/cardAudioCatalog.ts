import { ScoundrelCard } from '../engine/types';

export type MonsterArchetype =
  | 'slime'
  | 'goblin'
  | 'hobgoblin'
  | 'skeleton'
  | 'ghoul'
  | 'ogre'
  | 'wraith'
  | 'troll'
  | 'succubus'
  | 'lich'
  | 'vampire_queen'
  | 'vampire_king'
  | 'dragon';

export type MonsterIntelligence =
  | 'ooze'
  | 'low'
  | 'tactical'
  | 'undead_low'
  | 'feral'
  | 'brute'
  | 'spectral'
  | 'savage'
  | 'cunning'
  | 'arcane'
  | 'royal'
  | 'primordial';

export type WeaponSoundFamily =
  | 'dagger'
  | 'short_sword'
  | 'hand_axe'
  | 'battle_axe'
  | 'longsword'
  | 'bastard_sword'
  | 'halberd'
  | 'greatsword'
  | 'runeblade'
  | 'club'
  | 'spear';

export type PotionSoundTier = 'minor' | 'greater' | 'wasted';

export interface MonsterAudioProfile {
  archetype: MonsterArchetype;
  intelligence: MonsterIntelligence;
  enterWav: string;
  battleWav: string;
  entranceLabel: { pt: string; en: string };
}

export const MONSTER_AUDIO_BY_VALUE: Record<number, MonsterAudioProfile> = {
  2: {
    archetype: 'slime',
    intelligence: 'ooze',
    enterWav: '/assets/audio/monsters/slime_enter.wav',
    battleWav: '/assets/audio/monsters/slime_battle.wav',
    entranceLabel: { pt: 'Borbulhar aquoso', en: 'Watery bubbling' },
  },
  3: {
    archetype: 'goblin',
    intelligence: 'low',
    enterWav: '/assets/audio/monsters/goblin_enter.wav',
    battleWav: '/assets/audio/monsters/goblin_battle.wav',
    entranceLabel: { pt: 'Gargalhada aguda', en: 'Shrill chitter' },
  },
  4: {
    archetype: 'hobgoblin',
    intelligence: 'tactical',
    enterWav: '/assets/audio/monsters/hobgoblin_enter.wav',
    battleWav: '/assets/audio/monsters/hobgoblin_battle.wav',
    entranceLabel: { pt: 'Brado tribal', en: 'Tribal bark' },
  },
  5: {
    archetype: 'skeleton',
    intelligence: 'undead_low',
    enterWav: '/assets/audio/monsters/skeleton_enter.wav',
    battleWav: '/assets/audio/monsters/skeleton_battle.wav',
    entranceLabel: { pt: 'Estalar de ossos', en: 'Rattling bones' },
  },
  6: {
    archetype: 'ghoul',
    intelligence: 'feral',
    enterWav: '/assets/audio/monsters/ghoul_enter.wav',
    battleWav: '/assets/audio/monsters/ghoul_battle.wav',
    entranceLabel: { pt: 'Silvo necrófago', en: 'Feral hiss' },
  },
  7: {
    archetype: 'ogre',
    intelligence: 'brute',
    enterWav: '/assets/audio/monsters/ogre_enter.wav',
    battleWav: '/assets/audio/monsters/ogre_battle.wav',
    entranceLabel: { pt: 'Rugido grave', en: 'Deep roar' },
  },
  8: {
    archetype: 'wraith',
    intelligence: 'spectral',
    enterWav: '/assets/audio/monsters/wraith_enter.wav',
    battleWav: '/assets/audio/monsters/wraith_battle.wav',
    entranceLabel: { pt: 'Lamento espectral', en: 'Spectral wail' },
  },
  9: {
    archetype: 'troll',
    intelligence: 'savage',
    enterWav: '/assets/audio/monsters/troll_enter.wav',
    battleWav: '/assets/audio/monsters/troll_battle.wav',
    entranceLabel: { pt: 'Rosnado gutural', en: 'Guttural rumble' },
  },
  10: {
    archetype: 'succubus',
    intelligence: 'cunning',
    enterWav: '/assets/audio/monsters/succubus_enter.wav',
    battleWav: '/assets/audio/monsters/succubus_battle.wav',
    entranceLabel: { pt: 'Sussurro abissal', en: 'Abyssal whisper' },
  },
  11: {
    archetype: 'lich',
    intelligence: 'arcane',
    enterWav: '/assets/audio/monsters/lich_enter.wav',
    battleWav: '/assets/audio/monsters/lich_battle.wav',
    entranceLabel: { pt: 'Maldição arcana', en: 'Arcane curse' },
  },
  12: {
    archetype: 'vampire_queen',
    intelligence: 'royal',
    enterWav: '/assets/audio/monsters/vampire_queen_enter.wav',
    battleWav: '/assets/audio/monsters/vampire_queen_battle.wav',
    entranceLabel: { pt: 'Riso aristocrático', en: 'Aristocratic laugh' },
  },
  13: {
    archetype: 'vampire_king',
    intelligence: 'royal',
    enterWav: '/assets/audio/monsters/vampire_king_enter.wav',
    battleWav: '/assets/audio/monsters/vampire_king_battle.wav',
    entranceLabel: { pt: 'Imprecação real', en: 'Royal imprecation' },
  },
  14: {
    archetype: 'dragon',
    intelligence: 'primordial',
    enterWav: '/assets/audio/monsters/dragon_enter.wav',
    battleWav: '/assets/audio/monsters/dragon_battle.wav',
    entranceLabel: { pt: 'Rugido primordial', en: 'Primordial roar' },
  },
};

export const WEAPON_AUDIO_BY_VALUE: Record<
  number,
  { family: WeaponSoundFamily; wavPath: string; soundLabel: { pt: string; en: string } }
> = {
  2: {
    family: 'dagger',
    wavPath: '/assets/audio/weapons/dagger.wav',
    soundLabel: { pt: 'Fio rápido e agudo', en: 'Crisp light blade' },
  },
  3: {
    family: 'short_sword',
    wavPath: '/assets/audio/weapons/short_sword.wav',
    soundLabel: { pt: 'Saque ágil de aço', en: 'Agile steel draw' },
  },
  4: {
    family: 'hand_axe',
    wavPath: '/assets/audio/weapons/hand_axe.wav',
    soundLabel: { pt: 'Ferro curto e cabo', en: 'Iron head & haft' },
  },
  5: {
    family: 'battle_axe',
    wavPath: '/assets/audio/weapons/battle_axe.wav',
    soundLabel: { pt: 'Golpe grave de ferro', en: 'Heavy iron cleave' },
  },
  6: {
    family: 'longsword',
    wavPath: '/assets/audio/weapons/longsword.wav',
    soundLabel: { pt: 'Ressonância de aço', en: 'Resonant knightly steel' },
  },
  7: {
    family: 'bastard_sword',
    wavPath: '/assets/audio/weapons/bastard_sword.wav',
    soundLabel: { pt: 'Lâmina nobre profunda', en: 'Deep broadsword draw' },
  },
  8: {
    family: 'halberd',
    wavPath: '/assets/audio/weapons/halberd.wav',
    soundLabel: { pt: 'Haste e lâmina longa', en: 'Polearm haft & sweep' },
  },
  9: {
    family: 'greatsword',
    wavPath: '/assets/audio/weapons/greatsword.wav',
    soundLabel: { pt: 'Aço monumental', en: 'Monumental broad-blade' },
  },
  10: {
    family: 'runeblade',
    wavPath: '/assets/audio/weapons/runeblade.wav',
    soundLabel: { pt: 'Canto arcano rúnico', en: 'Arcane runic chime' },
  },
};

export const POTION_WAV_BY_TIER: Record<PotionSoundTier, string> = {
  minor: '/assets/audio/potions/potion_minor.wav',
  greater: '/assets/audio/potions/potion_greater.wav',
  wasted: '/assets/audio/potions/potion_wasted.wav',
};

export function getPotionAudioLabel(value: number): { pt: string; en: string } {
  if (value <= 3) {
    return { pt: 'Vidrinho e gole suave', en: 'Glass vial & light gulp' };
  }
  if (value <= 5) {
    return { pt: 'Acorde alquímico', en: 'Alchemical chime' };
  }
  if (value === 6) {
    return { pt: 'Brinde do monge', en: 'Monk’s blessing' };
  }
  if (value === 9) {
    return { pt: 'Bênção da sacerdotisa', en: 'Priestess’s blessing' };
  }
  if (value === 10) {
    return { pt: 'Chama da fênix', en: 'Phoenix flame' };
  }
  return { pt: 'Elixir de resgate', en: 'Rescue elixir chime' };
}

export function getMonsterAudioProfile(value: number): MonsterAudioProfile {
  return MONSTER_AUDIO_BY_VALUE[value] ?? MONSTER_AUDIO_BY_VALUE[2];
}

export function getWeaponAudioProfile(value: number): {
  family: WeaponSoundFamily;
  wavPath: string;
  soundLabel: { pt: string; en: string };
} {
  return WEAPON_AUDIO_BY_VALUE[value] ?? WEAPON_AUDIO_BY_VALUE[6];
}

export function getPotionTier(value: number, wasted: boolean): PotionSoundTier {
  if (wasted) return 'wasted';
  return value >= 4 ? 'greater' : 'minor';
}

export function padPotionValue(value: number): string {
  return String(Math.max(1, Math.min(10, Math.round(value)))).padStart(2, '0');
}

/**
 * Canonical activation/drink WAV path for a potion value:
 * - 01–03: /assets/audio/potions/potion_minor.wav
 * - 04–05: /assets/audio/potions/potion_greater.wav
 * - 06–10: /assets/audio/potions/potion_06.wav .. /assets/audio/potions/potion_10.wav
 */
export function getPotionCanonicalWav(value: number): string {
  if (value >= 6) {
    return `/assets/audio/potions/potion_${padPotionValue(value)}.wav`;
  }
  return value >= 4 ? POTION_WAV_BY_TIER.greater : POTION_WAV_BY_TIER.minor;
}

/**
 * Canonical hover WAV path for a potion value:
 * - 01–05: /assets/audio/potions/potion_hover.wav
 * - 06–10: /assets/audio/potions/06_hover.wav .. /assets/audio/potions/10_hover.wav
 */
export function getPotionHoverCanonicalWav(value: number): string {
  if (value >= 6) {
    return `/assets/audio/potions/${padPotionValue(value)}_hover.wav`;
  }
  return '/assets/audio/potions/potion_hover.wav';
}

/**
 * Ordered candidate local audio paths when activating a potion by value:
 * - Wasted: cards/hearts-<v>_wasted.* -> potions/potion_wasted.*
 * - 01–03: cards/hearts-<v>.* -> potions/potion_0<v>.* -> potions/potion_minor.*
 * - 04–05: cards/hearts-<v>.* -> potions/potion_0<v>.* -> potions/potion_greater.*
 * - 06–10: cards/hearts-<v>.* -> potions/potion_06..10.* -> potions/potion_6..9.* -> potions/potion_greater.*
 */
export function getPotionAudioCandidates(value: number, wasted: boolean): string[] {
  if (wasted) {
    return [
      ...expandAudioExtensions(`/assets/audio/cards/hearts-${value}_wasted.wav`),
      ...expandAudioExtensions(POTION_WAV_BY_TIER.wasted),
    ];
  }

  const padded = padPotionValue(value);
  const tier = getPotionTier(value, false);
  const candidates: string[] = [
    ...expandAudioExtensions(`/assets/audio/cards/hearts-${value}.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}.wav`),
  ];

  if (value < 10) {
    candidates.push(...expandAudioExtensions(`/assets/audio/potions/potion_${value}.wav`));
  }

  candidates.push(...expandAudioExtensions(POTION_WAV_BY_TIER[tier]));
  return candidates;
}

/**
 * Ordered candidate local audio paths for a potion's Intro/Epilogue sound (e.g. Game Over card):
 * 1. Optional dedicated intro/escape overrides (cards/hearts-<v>_enter.*, potions/potion_<nn>_enter.*, potions/<nn>_enter.*, potions/potion_<nn>_escape.*, potions/<nn>_escape.*)
 * 2. Individualized rescued-prisoner potion sound (cards/hearts-<v>.*, potions/potion_06..10.*, potions/potion_6..9.*)
 * 3. Individualized hover sound (potions/06_hover..10_hover.*, potions/potion_06_hover..*)
 * 4. Shared tier fallback (potions/potion_greater.* / potion_minor.*)
 */
export function getPotionIntroAudioCandidates(value: number): string[] {
  const padded = padPotionValue(value);
  const tier = getPotionTier(value, false);
  const candidates: string[] = [
    ...expandAudioExtensions(`/assets/audio/cards/hearts-${value}_enter.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}_enter.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/${padded}_enter.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}_escape.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/${padded}_escape.wav`),
    ...expandAudioExtensions(`/assets/audio/cards/hearts-${value}.wav`),
    ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}.wav`),
  ];

  if (value < 10) {
    candidates.push(...expandAudioExtensions(`/assets/audio/potions/potion_${value}.wav`));
  }

  if (value >= 6) {
    candidates.push(
      ...expandAudioExtensions(`/assets/audio/potions/${padded}_hover.wav`),
      ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}_hover.wav`)
    );
  }

  candidates.push(...expandAudioExtensions(POTION_WAV_BY_TIER[tier]));
  return candidates;
}

/**
 * Ordered candidate local audio paths when hovering a potion card by value:
 * - 06–10: potions/06_hover..10_hover.* (also accepts potion_06_hover.*, sfx/06_hover.*)
 *          then falls back to potion_hover.* / sfx/hover_potion.*
 * - 01–05: potions/potion_hover.* -> sfx/potion_hover.* -> sfx/hover_potion.*
 */
export function getPotionHoverAudioCandidates(value: number): string[] {
  const candidates: string[] = [];

  if (value >= 6) {
    const padded = padPotionValue(value);
    candidates.push(
      ...expandAudioExtensions(`/assets/audio/potions/${padded}_hover.wav`),
      ...expandAudioExtensions(`/assets/audio/potions/potion_${padded}_hover.wav`)
    );
    if (value < 10) {
      candidates.push(
        ...expandAudioExtensions(`/assets/audio/potions/${value}_hover.wav`),
        ...expandAudioExtensions(`/assets/audio/potions/potion_${value}_hover.wav`)
      );
    }
    candidates.push(
      ...expandAudioExtensions(`/assets/audio/sfx/${padded}_hover.wav`),
      ...expandAudioExtensions(`/assets/audio/sfx/potion_${padded}_hover.wav`)
    );
  }

  candidates.push(
    ...expandAudioExtensions('/assets/audio/potions/potion_hover.wav'),
    ...expandAudioExtensions('/assets/audio/sfx/potion_hover.wav'),
    ...expandAudioExtensions('/assets/audio/sfx/hover_potion.wav')
  );

  return candidates;
}

export const AUDIO_EXTENSIONS = ['.wav', '.mp3', '.ogg', '.flac'] as const;

/**
 * Given a canonical path like "/assets/audio/monsters/troll_enter.wav",
 * returns candidate URLs across supported local audio extensions (.wav, .mp3, .ogg, .flac).
 */
export function expandAudioExtensions(canonicalPath: string): string[] {
  const base = canonicalPath.replace(/\.(wav|mp3|ogg|flac)$/i, '');
  return AUDIO_EXTENSIONS.map((ext) => `${base}${ext}`);
}

export type MonsterSuit = 'clubs' | 'spades';
export type MonsterVocalGender = 'female' | 'male' | 'neutral';

/**
 * Vocal/sound gender rule for all 26 monster cards:
 * - 2 (Slime) & 14/A (Dragons): 'neutral' (no female/male vocal split)
 * - 3–9 & 11/J (Goblin, Hobgoblin, Skeleton, Ghoul, Ogre, Wraith/Banshee, Troll, Lich):
 *   ♣ (_c) = 'female', ♠ (_s) = 'male'
 * - 10: 10♣ Succubus = 'female', 10♠ Incubus = 'male'
 * - 12/Q (Vampire Queens): both ♣ and ♠ = 'female'
 * - 13/K (Vampire Kings): both ♣ and ♠ = 'male'
 */
export function getMonsterVocalGender(
  value: number,
  suit: MonsterSuit
): MonsterVocalGender {
  if (value === 2 || value === 14) return 'neutral';
  if (value === 12) return 'female';
  if (value === 13) return 'male';
  return suit === 'clubs' ? 'female' : 'male';
}

/**
 * Canonical suit-specific monster audio path:
 * - 3–9 & 11 (goblin, hobgoblin, skeleton, ghoul, ogre, wraith, troll, lich):
 *   /assets/audio/monsters/<archetype>_<phase>_c.wav (♣ female)
 *   /assets/audio/monsters/<archetype>_<phase>_s.wav (♠ male)
 * - 10♣ Succubus: /assets/audio/monsters/succubus_<phase>.wav (female)
 * - 10♠ Incubus: /assets/audio/monsters/incubus_<phase>.wav (male counterpart of succubus)
 * - 12/Q Vampire Queens (both female) & 13/K Vampire Kings (both male):
 *   /assets/audio/monsters/<archetype>_<phase>_<c|s>.wav (with shared fallback)
 * - 2 Slime & 14/A Dragons (neutral): also accept _c/_s overrides with shared fallback
 */
export function getMonsterSuitCanonicalWav(
  archetype: MonsterArchetype,
  suit: MonsterSuit,
  phase: 'enter' | 'battle'
): string {
  if (archetype === 'succubus') {
    return suit === 'spades'
      ? `/assets/audio/monsters/incubus_${phase}.wav`
      : `/assets/audio/monsters/succubus_${phase}.wav`;
  }
  const suitChar = suit === 'clubs' ? 'c' : 's';
  return `/assets/audio/monsters/${archetype}_${phase}_${suitChar}.wav`;
}

/**
 * Resolves ordered candidate local audio paths for a monster by value + suit (♣ / ♠):
 * 1. Exact card override (/assets/audio/cards/clubs-7_enter.*)
 * 2. Canonical suit-specific monster audio:
 *    - 10♠ Íncubo: /assets/audio/monsters/incubus_enter.* (then incubus_enter_s.*, succubus_enter_s.*, succubus_s_enter.*)
 *    - 10♣ Súcubo: /assets/audio/monsters/succubus_enter_c.* -> succubus_c_enter.* -> succubus_enter.*
 *    - Others: /assets/audio/monsters/<archetype>_<phase>_<c|s>.* (e.g. ogre_enter_c.*, goblin_battle_s.*)
 * 3. Legacy suit-prefix compatibility (/assets/audio/monsters/<archetype>_<c|s>_<phase>.*)
 * 4. Shared archetype fallback (/assets/audio/monsters/<archetype>_<phase>.*)
 */
export function getMonsterSuitAudioCandidates(
  value: number,
  suit: MonsterSuit,
  phase: 'enter' | 'battle'
): string[] {
  const profile = getMonsterAudioProfile(value);
  const suitChar = suit === 'clubs' ? 'c' : 's';
  const candidates: string[] = [
    ...expandAudioExtensions(`/assets/audio/cards/${suit}-${value}_${phase}.wav`),
  ];

  if (profile.archetype === 'succubus') {
    if (suit === 'spades') {
      candidates.push(
        ...expandAudioExtensions(`/assets/audio/monsters/incubus_${phase}.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/incubus_${phase}_s.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/succubus_${phase}_s.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/succubus_s_${phase}.wav`)
      );
    } else {
      candidates.push(
        ...expandAudioExtensions(`/assets/audio/monsters/succubus_${phase}_c.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/succubus_c_${phase}.wav`)
      );
    }
  } else {
    candidates.push(
      ...expandAudioExtensions(`/assets/audio/monsters/${profile.archetype}_${phase}_${suitChar}.wav`),
      ...expandAudioExtensions(`/assets/audio/monsters/${profile.archetype}_${suitChar}_${phase}.wav`)
    );
  }

  candidates.push(
    ...expandAudioExtensions(phase === 'enter' ? profile.enterWav : profile.battleWav)
  );
  return candidates;
}

/**
 * Resolves ordered candidate local audio paths for a specific card event.
 * For monsters, checks exact card override -> suit/gender variant (_c/_s) -> shared archetype.
 */
export function getCardWavCandidates(
  card: ScoundrelCard,
  event: 'enter' | 'battle' | 'equip' | 'drink' | 'wasted'
): string[] {
  if (card.category === 'monster') {
    const phase = event === 'enter' ? 'enter' : 'battle';
    const monsterSuit: MonsterSuit = card.suit === 'spades' ? 'spades' : 'clubs';
    return getMonsterSuitAudioCandidates(card.value, monsterSuit, phase);
  }

  if (card.category === 'weapon') {
    const profile = getWeaponAudioProfile(card.value);
    return [
      ...expandAudioExtensions(`/assets/audio/cards/${card.id}.wav`),
      ...expandAudioExtensions(profile.wavPath),
    ];
  }

  return getPotionAudioCandidates(card.value, event === 'wasted');
}

/**
 * Picks the most powerful monster from a list of cards (typically newly revealed room cards).
 * If two monsters share the highest value, prefers Spades (shadow/arcane) over Clubs.
 */
export function findStrongestMonster(cards: readonly ScoundrelCard[]): ScoundrelCard | null {
  let strongest: ScoundrelCard | null = null;
  for (const card of cards) {
    if (card.category !== 'monster') continue;
    if (
      !strongest ||
      card.value > strongest.value ||
      (card.value === strongest.value && card.suit === 'spades' && strongest.suit !== 'spades')
    ) {
      strongest = card;
    }
  }
  return strongest;
}
