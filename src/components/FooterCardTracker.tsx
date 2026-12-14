import { useMemo } from 'react';
import { getSuitSymbol } from '../engine/bestiary';
import { createScoundrelDeck } from '../engine/deck';
import { GameState, Language, ScoundrelCard, Suit } from '../engine/types';

interface FooterCardTrackerProps {
  state: GameState;
  lang: Language;
}

const SUIT_ORDER: Record<Suit, number> = {
  spades: 0,
  clubs: 1,
  diamonds: 2,
  hearts: 3,
};

const FULL_CATALOG = createScoundrelDeck();

// Line 1: 26 Monsters (A♠ A♣ K♠ K♣ ... 2♠ 2♣)
const MONSTER_CARDS: readonly ScoundrelCard[] = FULL_CATALOG.filter(
  (c) => c.category === 'monster'
).sort((a, b) => {
  if (b.value !== a.value) return b.value - a.value;
  return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
});

// Line 2a: 9 Weapons (10♦ .. 2♦)
const WEAPON_CARDS: readonly ScoundrelCard[] = FULL_CATALOG.filter(
  (c) => c.category === 'weapon'
).sort((a, b) => b.value - a.value);

// Line 2b: 9 Potions (10♥ .. 2♥)
const POTION_CARDS: readonly ScoundrelCard[] = FULL_CATALOG.filter(
  (c) => c.category === 'potion'
).sort((a, b) => b.value - a.value);

type CardLocation = 'dungeon' | 'room' | 'equipped' | 'slain' | 'discard';

function getLocationLabel(loc: CardLocation, lang: Language): string {
  if (lang === 'pt') {
    switch (loc) {
      case 'dungeon':
        return 'Na masmorra';
      case 'room':
        return 'Na sala';
      case 'equipped':
        return 'Equipada';
      case 'slain':
        return 'Abatido na arma';
      case 'discard':
        return 'Consumida / Descarte';
    }
  }
  switch (loc) {
    case 'dungeon':
      return 'In dungeon';
    case 'room':
      return 'In room';
    case 'equipped':
      return 'Equipped';
    case 'slain':
      return 'Slain on weapon';
    case 'discard':
      return 'Consumed / Discard';
  }
}

export function FooterCardTracker({ state, lang }: FooterCardTrackerProps) {
  const locationMap = useMemo(() => {
    const map = new Map<string, CardLocation>();
    for (const c of state.dungeon) map.set(c.id, 'dungeon');
    for (const c of state.room) map.set(c.id, 'room');
    if (state.equippedWeapon) map.set(state.equippedWeapon.id, 'equipped');
    for (const c of state.slainStack) map.set(c.id, 'slain');
    for (const c of state.discard) map.set(c.id, 'discard');
    return map;
  }, [state.dungeon, state.room, state.equippedWeapon, state.slainStack, state.discard]);

  const renderToken = (card: ScoundrelCard) => {
    const loc: CardLocation = locationMap.get(card.id) ?? 'discard';
    const isConsumed = loc !== 'dungeon' && loc !== 'room';
    const isInRoom = loc === 'room';
    const isRed = card.suit === 'diamonds' || card.suit === 'hearts';
    const symbol = getSuitSymbol(card.suit);

    const colorClass = isConsumed
      ? 'line-through decoration-[#8f8574]/80 text-[#726a5e]/45'
      : isInRoom
        ? isRed
          ? 'font-bold text-[#ff7b7b] underline decoration-[#c89b3c]/75 underline-offset-2'
          : 'font-bold text-[#f8f2e6] underline decoration-[#c89b3c]/75 underline-offset-2'
        : isRed
          ? 'text-[#ea6a6a]/90'
          : 'text-[#cfc6b4]/90';

    return (
      <span
        key={card.id}
        title={`${card.rankLabel}${symbol} ${card.name[lang]} — ${getLocationLabel(loc, lang)}`}
        className={`font-mono-num inline-block px-[2px] transition-opacity ${colorClass}`}
      >
        {card.rankLabel}
        {symbol}
      </span>
    );
  };

  return (
    <footer
      aria-label={lang === 'pt' ? 'Rastreador de cartas do baralho' : 'Deck card tracker'}
      className="mx-auto w-full max-w-[960px] pt-1 text-center text-[10px] leading-snug select-none sm:text-[11px] 2xl:max-w-[1200px] 2xl:text-xs"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5">
        {MONSTER_CARDS.map(renderToken)}
      </div>
      <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5">
        {WEAPON_CARDS.map(renderToken)}
        <span aria-hidden="true" className="px-1.5 text-[#5e564a]">
          ·
        </span>
        {POTION_CARDS.map(renderToken)}
      </div>
    </footer>
  );
}
