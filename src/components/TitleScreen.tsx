import { Fragment } from 'react';
import { motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { CardArtMode, Language, Suit } from '../engine/types';
import { Translations } from '../i18n/translations';
import { CardArtwork } from './CardArtwork';

interface TitleScreenProps {
  t: Translations;
  lang: Language;
  artMode: CardArtMode;
  bestScore: number | null;
  onStart: () => void;
}

function renderInlineItalics(text: string) {
  const parts = text.split(/(_[^_]+_)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

const SHOWCASE_CARDS: {
  rank: string;
  value: number;
  suit: string;
  suitKey: Suit;
  isMonster?: boolean;
  red: boolean;
  image: string;
  pt: string;
  en: string;
  rotate: number;
  offsetY: number;
}[] = [
  {
    rank: '10',
    value: 10,
    suit: '♦',
    suitKey: 'diamonds',
    red: true,
    image: '/assets/cards/svg_n/weapon_runeblade.svg',
    pt: 'Lâmina Rúnica',
    en: 'Runeblade',
    rotate: -9,
    offsetY: 10,
  },
  {
    rank: 'A',
    value: 14,
    suit: '♣',
    suitKey: 'clubs',
    isMonster: true,
    red: false,
    image: '/assets/cards/svg_n/monster_dragon.svg',
    pt: 'Dragoa das Cinzas',
    en: 'Ash Dragoness',
    rotate: 0,
    offsetY: -8,
  },
  {
    rank: '10',
    value: 10,
    suit: '♥',
    suitKey: 'hearts',
    red: true,
    image: '/assets/cards/svg_n/potion_elixir.svg',
    pt: 'Elixir Real',
    en: 'Royal Elixir',
    rotate: 9,
    offsetY: 10,
  },
];

export function TitleScreen({
  t,
  lang,
  artMode,
  bestScore,
  onStart,
}: TitleScreenProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1220px] flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:py-10 2xl:max-w-[1440px]">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* Left editorial column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <p className="text-xs font-medium tracking-[0.22em] text-[#c89b3c] uppercase">
            {t.subtitle} · 44 {t.cardsLeft}
          </p>

          <h1 className="font-display text-4xl font-bold tracking-[0.06em] text-[#f6efe0] sm:text-5xl lg:text-6xl">
            {t.title}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#cfc6b4] sm:text-lg">
            {renderInlineItalics(t.tagline)}
          </p>

          {/* Clean unboxed metadata strip (zero pills) */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#eae2d0]/12 py-3.5 text-xs text-[#b7ad9a] sm:text-sm">
            <span>26 ♣♠</span>
            <span aria-hidden="true" className="text-[#5e564a]">·</span>
            <span>9 ♦</span>
            <span aria-hidden="true" className="text-[#5e564a]">·</span>
            <span>9 ♥</span>
            <span aria-hidden="true" className="text-[#5e564a]">·</span>
            <span className="font-mono-num text-[#ebe3d2]">20 HP</span>
            {bestScore !== null && (
              <>
                <span aria-hidden="true" className="text-[#5e564a]">·</span>
                <span className="font-mono-num inline-flex items-center gap-1.5 text-[#e0bd72]">
                  <Trophy className="h-3.5 w-3.5" />
                  {t.bestScore}: {bestScore}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onStart}
              aria-keyshortcuts="Enter"
              className="inline-flex items-center gap-2.5 rounded-[4px] border border-[#c89b3c] bg-[#c89b3c] px-7 py-3 text-sm font-semibold tracking-wider text-[#13110e] transition-colors hover:bg-[#e0b85c] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e0bd72] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.startRun}</span>
              <span
                aria-hidden="true"
                className="font-mono-num rounded-[2px] border border-[#13110e]/25 bg-[#13110e]/10 px-1.5 py-0.5 text-[10px] font-bold tracking-normal opacity-80"
              >
                Enter
              </span>
            </button>
            <p className="text-xs leading-snug text-[#c7beab] sm:text-sm">
              {t.headphonesHint}
            </p>
          </div>
        </motion.div>

        {/* Right classic 3-card engraved fan showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center py-4"
        >
          <div className="relative flex items-center justify-center">
            {SHOWCASE_CARDS.map((card, i) => (
              <div
                key={card.en}
                style={{
                  transform: `rotate(${card.rotate}deg) translateY(${card.offsetY}px)`,
                  marginLeft: i === 0 ? 0 : '-36px',
                }}
                className={`engraved-frame relative flex h-[220px] w-[150px] flex-col justify-between rounded-[6px] p-3 sm:h-[268px] sm:w-[184px] 2xl:h-[348px] 2xl:w-[240px] 2xl:p-4 ${
                  i === 1 ? 'parchment-card-royal z-20 ring-1 ring-[#c89b3c]/60' : 'parchment-card z-10'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[3px] border border-[var(--card-inner-border)] 2xl:inset-2"
                />
                <div
                  className={`relative z-10 flex items-baseline gap-1 ${
                    card.red
                      ? 'text-[var(--card-suit-red)]'
                      : 'text-[var(--card-suit-black)]'
                  }`}
                >
                  <span className="font-display text-2xl font-bold leading-none 2xl:text-3xl">
                    {card.rank}
                  </span>
                  <span className="text-lg leading-none 2xl:text-2xl">{card.suit}</span>
                </div>
                <CardArtwork
                  imagePath={card.image}
                  artMode={artMode}
                  suit={card.suitKey}
                  isMonster={card.isMonster}
                  cardValue={card.value}
                  alt={lang === 'pt' ? card.pt : card.en}
                  className={`relative z-10 mx-auto h-24 w-24 sm:h-32 sm:w-32 2xl:h-44 2xl:w-44 ${
                    artMode === 'svg' ? 'object-contain' : 'rounded-[3px] object-cover'
                  }`}
                />
                <div className="relative z-10 border-t border-[var(--card-divider)] pt-1.5 2xl:pt-2">
                  <p className="font-display truncate text-xs font-bold text-[var(--card-ink-strong)] sm:text-sm 2xl:text-base">
                    {lang === 'pt' ? card.pt : card.en}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom 4-suit summary strip */}
      <div className="mt-12 grid grid-cols-1 gap-4 border-t border-[#eae2d0]/12 pt-6 text-xs text-[#b9af9d] sm:grid-cols-2 lg:grid-cols-4">
        <p>{t.suitClubsDesc}</p>
        <p>{t.suitSpadesDesc}</p>
        <p>{t.suitDiamondsDesc}</p>
        <p>{t.suitHeartsDesc}</p>
      </div>

      {/* Quiet copyright & repository link */}
      <p className="mt-6 border-t border-[#eae2d0]/8 pt-4 text-center text-xs text-[#8f8574]">
        Dimas Gomez, 2026 (GPL) ::{' '}
        <a
          href="https://github.com/dimasgomez/scoundrel"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#c89b3c] underline decoration-[#c89b3c]/40 underline-offset-2 transition-colors hover:text-[#e0bd72]"
        >
          Github
        </a>
      </p>
    </main>
  );
}
