import { buildFullCatalog } from './bestiary';
import { ScoundrelCard } from './types';

export const ROOM_SIZE = 4;

/**
 * Creates a fresh unshuffled 44-card Scoundrel deck:
 * - 26 Monsters (2-10, J=11, Q=12, K=13, A=14 of Clubs & Spades)
 * - 9 Weapons (2-10 of Diamonds)
 * - 9 Health Potions (2-10 of Hearts)
 * Jokers, Red Face Cards, and Red Aces are excluded per official rules.
 */
export function createScoundrelDeck(): ScoundrelCard[] {
  return buildFullCatalog();
}

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffleDeck<T>(cards: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deals cards one by one from the top of the dungeon until the room holds up to 4 cards.
 */
export function dealUpToRoom(
  dungeon: readonly ScoundrelCard[],
  currentRoom: readonly ScoundrelCard[]
): { nextDungeon: ScoundrelCard[]; nextRoom: ScoundrelCard[] } {
  const needed = Math.max(0, ROOM_SIZE - currentRoom.length);
  const drawn = dungeon.slice(0, needed);
  return {
    nextDungeon: dungeon.slice(drawn.length),
    nextRoom: [...currentRoom, ...drawn],
  };
}

/**
 * Scoops all 4 cards from the current Room and places them at the bottom (end) of the Dungeon,
 * then deals a fresh Room from the top of the Dungeon.
 */
export function scoopRoomToBottomAndRedeal(
  dungeon: readonly ScoundrelCard[],
  room: readonly ScoundrelCard[]
): { nextDungeon: ScoundrelCard[]; nextRoom: ScoundrelCard[] } {
  const dungeonWithScooped = [...dungeon, ...room];
  return dealUpToRoom(dungeonWithScooped, []);
}
