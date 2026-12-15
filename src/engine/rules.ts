import { createScoundrelDeck, dealUpToRoom, ROOM_SIZE, scoopRoomToBottomAndRedeal, shuffleDeck } from './deck';
import { previewCardAction } from './preview';
import { ActionLogEntry, CombatMode, GameState, ScoundrelCard, ScoreBreakdown } from './types';

export const STARTING_HP = 20;

function toFixedRoomSlots(cards: readonly ScoundrelCard[]): (ScoundrelCard | null)[] {
  return Array.from({ length: ROOM_SIZE }, (_, idx) => cards[idx] ?? null);
}

/**
 * Deals cards from the top of the dungeon into empty (`null`) room slots while keeping
 * any carry-over card in its exact slot position.
 */
function refillRoomSlots(
  dungeon: readonly ScoundrelCard[],
  currentSlots: readonly (ScoundrelCard | null)[]
): {
  nextDungeon: ScoundrelCard[];
  nextRoomSlots: (ScoundrelCard | null)[];
  nextRoom: ScoundrelCard[];
} {
  let cursor = 0;
  const nextRoomSlots: (ScoundrelCard | null)[] = Array.from({ length: ROOM_SIZE }, (_, idx) => {
    const existing = currentSlots[idx] ?? null;
    if (existing) return existing;
    const drawn = dungeon[cursor] ?? null;
    if (drawn) {
      cursor += 1;
    }
    return drawn;
  });

  const nextDungeon = dungeon.slice(cursor);
  const nextRoom = nextRoomSlots.filter((c): c is ScoundrelCard => c !== null);
  return { nextDungeon, nextRoomSlots, nextRoom };
}

export function createTitleGameState(): GameState {
  return {
    phase: 'TITLE',
    dungeon: createScoundrelDeck(),
    room: [],
    roomSlots: toFixedRoomSlots([]),
    discard: [],
    hp: STARTING_HP,
    maxHp: STARTING_HP,
    equippedWeapon: null,
    slainStack: [],
    cardsResolvedThisTurn: 0,
    potionUsedThisTurn: false,
    fledLastTurn: false,
    lastResolvedCard: null,
    lastPotionWasEffective: false,
    turnNumber: 1,
    roomsCleared: 0,
    monstersSlainCount: 0,
    log: [],
    score: null,
  };
}

export function startNewGame(rng: () => number = Math.random): GameState {
  const shuffled = shuffleDeck(createScoundrelDeck(), rng);
  const { nextDungeon, nextRoom } = dealUpToRoom(shuffled, []);

  return {
    phase: 'PLAYING',
    dungeon: nextDungeon,
    room: nextRoom,
    roomSlots: toFixedRoomSlots(nextRoom),
    discard: [],
    hp: STARTING_HP,
    maxHp: STARTING_HP,
    equippedWeapon: null,
    slainStack: [],
    cardsResolvedThisTurn: 0,
    potionUsedThisTurn: false,
    fledLastTurn: false,
    lastResolvedCard: null,
    lastPotionWasEffective: false,
    turnNumber: 1,
    roomsCleared: 0,
    monstersSlainCount: 0,
    log: [],
    score: null,
  };
}

/**
 * Official Scoundrel flee rule:
 * - May avoid a fresh Room (0 cards resolved this turn, 4 cards in room).
 * - May NOT avoid two Rooms in a row.
 * - Requires at least 1 card remaining in the Dungeon so avoiding actually changes the Room.
 */
export function canFleeRoom(state: GameState): boolean {
  return (
    state.phase === 'PLAYING' &&
    state.cardsResolvedThisTurn === 0 &&
    state.room.length === ROOM_SIZE &&
    !state.fledLastTurn &&
    state.dungeon.length > 0
  );
}

export function fleeRoom(state: GameState): GameState {
  if (!canFleeRoom(state)) {
    return state;
  }

  const { nextDungeon, nextRoom } = scoopRoomToBottomAndRedeal(state.dungeon, state.room);
  const entry: ActionLogEntry = {
    id: state.log.length + 1,
    turn: state.turnNumber,
    type: 'flee',
    hpBefore: state.hp,
    hpAfter: state.hp,
  };

  return {
    ...state,
    dungeon: nextDungeon,
    room: nextRoom,
    roomSlots: toFixedRoomSlots(nextRoom),
    cardsResolvedThisTurn: 0,
    potionUsedThisTurn: false,
    fledLastTurn: true,
    turnNumber: state.turnNumber + 1,
    log: [entry, ...state.log].slice(0, 24),
  };
}

export function calculateScore(
  isVictory: boolean,
  hp: number,
  maxHp: number,
  dungeon: readonly ScoundrelCard[],
  room: readonly ScoundrelCard[],
  lastResolvedCard: ScoundrelCard | null,
  lastPotionWasEffective: boolean
): ScoreBreakdown {
  const remainingMonsters = [...room, ...dungeon].filter((c) => c.category === 'monster');
  const remainingMonsterSum = remainingMonsters.reduce((acc, m) => acc + m.value, 0);

  if (!isVictory) {
    return {
      total: hp - remainingMonsterSum,
      isVictory: false,
      remainingHp: hp,
      potionBonus: 0,
      remainingMonsters,
      remainingMonsterSum,
    };
  }

  // Official special rule: if life is 20 and last card was a health potion, score = 20 + potion value.
  const potionBonus =
    hp === maxHp && lastResolvedCard?.category === 'potion' && lastPotionWasEffective
      ? lastResolvedCard.value
      : 0;

  return {
    total: hp + potionBonus,
    isVictory: true,
    remainingHp: hp,
    potionBonus,
    remainingMonsters: [],
    remainingMonsterSum: 0,
  };
}

export function playCardFromRoom(
  state: GameState,
  cardId: string,
  preferredCombatMode: CombatMode = 'weapon'
): GameState {
  if (state.phase !== 'PLAYING') {
    return state;
  }

  const cardIndex = state.room.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) {
    return state;
  }

  const card = state.room[cardIndex];
  const preview = previewCardAction(state, card, preferredCombatMode);
  const remainingRoomSlots = state.roomSlots.map((slot) =>
    slot?.id === cardId ? null : slot
  );
  const remainingRoom = remainingRoomSlots.filter((c): c is ScoundrelCard => c !== null);

  let nextDiscard = [...state.discard];
  let nextEquippedWeapon = state.equippedWeapon;
  let nextSlainStack = [...state.slainStack];
  let nextPotionUsedThisTurn = state.potionUsedThisTurn;
  let nextMonstersSlainCount = state.monstersSlainCount;
  let lastPotionWasEffective = false;
  let logType: ActionLogEntry['type'] = 'weapon';
  let detailValue: number | undefined;

  if (card.category === 'weapon') {
    if (state.equippedWeapon) {
      nextDiscard = [...nextDiscard, state.equippedWeapon, ...state.slainStack];
    }
    nextEquippedWeapon = card;
    nextSlainStack = [];
    logType = 'weapon';
    detailValue = card.value;
  } else if (card.category === 'potion') {
    nextDiscard = [...nextDiscard, card];
    if (!preview.potionWasted) {
      nextPotionUsedThisTurn = true;
      lastPotionWasEffective = true;
      logType = 'potion';
      detailValue = preview.healedAmount;
    } else {
      if (!state.potionUsedThisTurn) {
        nextPotionUsedThisTurn = true;
      }
      lastPotionWasEffective = false;
      logType = 'potion_wasted';
      detailValue = 0;
    }
  } else {
    // Monster combat
    if (preview.effectiveMode === 'weapon') {
      nextSlainStack = [...state.slainStack, card];
      logType = 'monster_weapon';
      detailValue = preview.damageTaken;
    } else {
      nextDiscard = [...nextDiscard, card];
      logType = 'monster_barehanded';
      detailValue = preview.damageTaken;
    }
    if (!preview.isLethal) {
      nextMonstersSlainCount += 1;
    }
  }

  const entry: ActionLogEntry = {
    id: state.log.length + 1,
    turn: state.turnNumber,
    type: logType,
    card,
    hpBefore: state.hp,
    hpAfter: preview.nextHp,
    detailValue,
  };
  const nextLog = [entry, ...state.log].slice(0, 24);

  // 1. Check Defeat
  if (preview.isLethal || preview.nextHp <= 0) {
    // Official Scoundrel defeat scoring: keep unclamped negative HP from the fatal blow
    // (state.hp - damageTaken) and subtract all remaining monsters in the room and dungeon.
    const unclampedFinalHp = state.hp - preview.damageTaken;
    const score = calculateScore(
      false,
      unclampedFinalHp,
      state.maxHp,
      state.dungeon,
      remainingRoom,
      card,
      false
    );
    return {
      ...state,
      phase: 'DEFEAT',
      room: remainingRoom,
      roomSlots: remainingRoomSlots,
      discard: nextDiscard,
      hp: 0,
      equippedWeapon: nextEquippedWeapon,
      slainStack: nextSlainStack,
      cardsResolvedThisTurn: state.cardsResolvedThisTurn + 1,
      potionUsedThisTurn: nextPotionUsedThisTurn,
      lastResolvedCard: card,
      lastPotionWasEffective,
      monstersSlainCount: nextMonstersSlainCount,
      log: nextLog,
      score,
    };
  }

  // 2. Check Victory (Dungeon empty and Room completely cleared)
  if (state.dungeon.length === 0 && remainingRoom.length === 0) {
    const score = calculateScore(
      true,
      preview.nextHp,
      state.maxHp,
      [],
      [],
      card,
      lastPotionWasEffective
    );
    return {
      ...state,
      phase: 'VICTORY',
      dungeon: [],
      room: [],
      roomSlots: toFixedRoomSlots([]),
      discard: nextDiscard,
      hp: preview.nextHp,
      equippedWeapon: nextEquippedWeapon,
      slainStack: nextSlainStack,
      cardsResolvedThisTurn: 0,
      potionUsedThisTurn: false,
      fledLastTurn: false,
      lastResolvedCard: card,
      lastPotionWasEffective,
      roomsCleared: state.roomsCleared + 1,
      monstersSlainCount: nextMonstersSlainCount,
      log: nextLog,
      score,
    };
  }

  // 3. Check Room Completion (3 cards resolved in a 4-card room, leaving 1 carry-over card)
  const resolvedCount = state.cardsResolvedThisTurn + 1;
  const completedStandardTurn = resolvedCount >= ROOM_SIZE - 1 && remainingRoom.length === 1;

  if (completedStandardTurn) {
    const { nextDungeon, nextRoomSlots, nextRoom } = refillRoomSlots(
      state.dungeon,
      remainingRoomSlots
    );
    return {
      ...state,
      dungeon: nextDungeon,
      room: nextRoom,
      roomSlots: nextRoomSlots,
      discard: nextDiscard,
      hp: preview.nextHp,
      equippedWeapon: nextEquippedWeapon,
      slainStack: nextSlainStack,
      cardsResolvedThisTurn: 0,
      potionUsedThisTurn: false,
      fledLastTurn: false,
      lastResolvedCard: card,
      lastPotionWasEffective,
      turnNumber: state.turnNumber + 1,
      roomsCleared: state.roomsCleared + 1,
      monstersSlainCount: nextMonstersSlainCount,
      log: nextLog,
    };
  }

  // 4. Continue resolving remaining cards in current Room
  return {
    ...state,
    room: remainingRoom,
    roomSlots: remainingRoomSlots,
    discard: nextDiscard,
    hp: preview.nextHp,
    equippedWeapon: nextEquippedWeapon,
    slainStack: nextSlainStack,
    cardsResolvedThisTurn: resolvedCount,
    potionUsedThisTurn: nextPotionUsedThisTurn,
    lastResolvedCard: card,
    lastPotionWasEffective,
    monstersSlainCount: nextMonstersSlainCount,
    log: nextLog,
  };
}
