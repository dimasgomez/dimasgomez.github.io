export type Suit = 'clubs' | 'spades' | 'diamonds' | 'hearts';

export type CardCategory = 'monster' | 'weapon' | 'potion';

export type Stratum = 1 | 2 | 3 | 4;

export type CombatMode = 'weapon' | 'barehanded';

export type Language = 'pt' | 'en';

export type CardArtMode = 'svg' | 'ilustra' | 'foto';

export type CardTheme = 'night' | 'day';

export type GamePhase = 'TITLE' | 'PLAYING' | 'VICTORY' | 'DEFEAT';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface ScoundrelCard {
  id: string;
  suit: Suit;
  value: number; // 2..14 (J=11, Q=12, K=13, A=14)
  rankLabel: string; // '2'..'10', 'J', 'Q', 'K', 'A'
  category: CardCategory;
  stratum?: Stratum;
  name: LocalizedText;
  subtitle: LocalizedText;
  lore: LocalizedText;
  imagePath: string;
}

export interface ActionPreview {
  card: ScoundrelCard;
  currentHp: number;
  nextHp: number;
  hpDelta: number;
  canUseWeapon: boolean;
  effectiveMode: CombatMode | null;
  damageTaken: number;
  healedAmount: number;
  potionWasted: boolean;
  replacesWeapon: boolean;
  currentWeaponCeiling: number | null;
  newWeaponCeiling: number | null;
  isLethal: boolean;
}

export interface ActionLogEntry {
  id: number;
  turn: number;
  type: 'monster_weapon' | 'monster_barehanded' | 'weapon' | 'potion' | 'potion_wasted' | 'flee';
  card?: ScoundrelCard;
  hpBefore: number;
  hpAfter: number;
  detailValue?: number;
}

export interface ScoreBreakdown {
  total: number;
  isVictory: boolean;
  remainingHp: number;
  potionBonus: number;
  remainingMonsters: ScoundrelCard[];
  remainingMonsterSum: number;
}

export interface GameState {
  phase: GamePhase;
  dungeon: ScoundrelCard[];
  room: ScoundrelCard[];
  roomSlots: (ScoundrelCard | null)[];
  discard: ScoundrelCard[];
  hp: number;
  maxHp: number;
  equippedWeapon: ScoundrelCard | null;
  slainStack: ScoundrelCard[];
  cardsResolvedThisTurn: number;
  potionUsedThisTurn: boolean;
  fledLastTurn: boolean;
  lastResolvedCard: ScoundrelCard | null;
  lastPotionWasEffective: boolean;
  turnNumber: number;
  roomsCleared: number;
  monstersSlainCount: number;
  log: ActionLogEntry[];
  score: ScoreBreakdown | null;
}
