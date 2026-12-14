import { motion } from 'motion/react';
import { getSuitSymbol } from '../engine/bestiary';
import { ActionPreview, CardArtMode, Language, ScoundrelCard } from '../engine/types';
import { Translations } from '../i18n/translations';
import { CardArtwork } from './CardArtwork';

interface PlayingCardProps {
  card: ScoundrelCard;
  lang: Language;
  t: Translations;
  artMode: CardArtMode;
  index?: number;
  isSelected?: boolean;
  preview?: ActionPreview | null;
  compact?: boolean;
  interactive?: boolean;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  onClick?: () => void;
}

export function PlayingCard({
  card,
  lang,
  t,
  artMode,
  index,
  isSelected = false,
  preview = null,
  compact = false,
  interactive = true,
  onHoverStart,
  onHoverEnd,
  onClick,
}: PlayingCardProps) {

  const isRedSuit = card.suit === 'hearts' || card.suit === 'diamonds';
  const isBoss = card.category === 'monster' && card.stratum === 4;
  const suitSymbol = getSuitSymbol(card.suit);

  const suitTextColor = isRedSuit
    ? 'text-[var(--card-suit-red)]'
    : 'text-[var(--card-suit-black)]';
  const innerBorderColor =
    card.category === 'weapon'
      ? 'border-[var(--card-inner-border-weapon)]'
      : card.category === 'potion'
        ? 'border-[var(--card-inner-border-potion)]'
        : isBoss
          ? 'border-[var(--card-inner-border-boss)]'
          : 'border-[var(--card-inner-border)]';

  const cardSurface = isBoss ? 'parchment-card-royal' : 'parchment-card';

  const renderPreviewStrip = () => {
    if (!preview || !isSelected) return null;

    const stripBase =
      'font-mono-num mt-[clamp(0.375rem,2.4cqw,0.6rem)] flex items-center justify-between rounded-[3px] px-[clamp(0.5rem,3.4cqw,0.75rem)] py-[clamp(0.25rem,1.8cqw,0.4rem)] text-[clamp(0.6875rem,5.5cqw,0.94rem)] font-bold tracking-tight';

    if (preview.card.category === 'monster') {
      const lethalOrDmg =
        preview.isLethal
          ? 'bg-[#7f1d1d] text-[#fdf2f2]'
          : preview.damageTaken > 0
            ? 'bg-[#991b1b] text-[#fdf2f2]'
            : 'bg-[#1f4d36] text-[#effaf3]';

      return (
        <div className={`${stripBase} ${lethalOrDmg}`}>
          <span>
            HP {preview.currentHp} → {preview.nextHp}
          </span>
          <span>
            {preview.damageTaken > 0 ? `-${preview.damageTaken}` : '0'}
          </span>
        </div>
      );
    }

    if (preview.card.category === 'potion') {
      const potionClass = preview.potionWasted
        ? 'bg-[#3b352e] text-[#dfd6c5]'
        : preview.healedAmount > 0
          ? 'bg-[#166534] text-[#f0fdf4]'
          : 'bg-[#3b352e] text-[#dfd6c5]';

      return (
        <div className={`${stripBase} ${potionClass}`}>
          <span>
            HP {preview.currentHp} → {preview.nextHp}
          </span>
          <span>
            {preview.potionWasted
              ? '×0'
              : preview.healedAmount > 0
                ? `+${preview.healedAmount}`
                : 'MAX'}
          </span>
        </div>
      );
    }

    return (
      <div className={`${stripBase} bg-[#785717] text-[#fdf9ed]`}>
        <span>
          HP {preview.currentHp} → {preview.nextHp}
        </span>
        <span>♦{card.value}</span>
      </div>
    );
  };

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{
        opacity: 1,
        y: isSelected && interactive ? -7 : 0,
        scale: isSelected && interactive ? 1.02 : 1,
      }}
      exit={{ opacity: 0, y: -12, scale: 0.94 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      disabled={!interactive}
      onMouseEnter={interactive ? onHoverStart : undefined}
      onMouseLeave={interactive ? onHoverEnd : undefined}
      onFocus={interactive ? onHoverStart : undefined}
      onBlur={interactive ? onHoverEnd : undefined}
      onClick={interactive ? onClick : undefined}
      aria-label={`${card.name[lang]} (${card.rankLabel}${suitSymbol})`}
      className={`group relative flex flex-col justify-between rounded-[6px] text-left select-none transition-shadow duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#c89b3c] ${cardSurface} ${
        isSelected && interactive ? 'engraved-frame-selected z-10' : 'engraved-frame'
      } ${interactive ? 'cursor-pointer' : 'cursor-default'} ${
        compact
          ? 'aspect-[5/7] w-full p-2'
          : 'aspect-[5/7.2] w-full min-h-[215px] p-[clamp(0.625rem,6cqw,1.125rem)] sm:min-h-[260px]'
      }`}
    >
      {/* Inner engraved border */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-[3px] border ${innerBorderColor} ${
          compact ? 'inset-1.5' : 'inset-[clamp(0.375rem,3cqw,0.625rem)]'
        }`}
      />

      {/* Top corner rank & suit + stratum/shortcut */}
      <div className="relative z-10 flex items-start justify-between gap-1 px-0.5">
        <div className={`flex items-baseline gap-1 leading-none ${suitTextColor}`}>
          <span
            className={`font-display font-bold ${
              compact ? 'text-base sm:text-lg' : 'text-[clamp(1.25rem,12.2cqw,2.25rem)]'
            }`}
          >
            {card.rankLabel}
          </span>
          <span className={compact ? 'text-sm' : 'text-[clamp(1rem,9.1cqw,1.7rem)]'}>
            {suitSymbol}
          </span>
        </div>

        <div className="flex flex-col items-end leading-none">
          {card.category === 'monster' && card.stratum && !compact && (
            <span className="font-mono-num text-[clamp(0.625rem,5.1cqw,0.875rem)] font-medium tracking-wider text-[var(--card-ink-muted)]">
              {card.stratum === 1
                ? 'I'
                : card.stratum === 2
                  ? 'II'
                  : card.stratum === 3
                    ? 'III'
                    : 'IV'}
            </span>
          )}
          {typeof index === 'number' && !compact && (
            <span className="font-mono-num mt-0.5 hidden text-[clamp(0.625rem,5.1cqw,0.875rem)] text-[var(--card-ink-subtle)] sm:inline">
              [{index + 1}]
            </span>
          )}
        </div>
      </div>

      {/* Center card artwork (Vector SVG svg_n/svg_d or Illustration PNG with auto fallback) */}
      <div className="relative z-10 my-auto flex flex-1 items-center justify-center py-1">
        <CardArtwork
          imagePath={card.imagePath}
          artMode={artMode}
          suit={card.suit}
          isMonster={card.category === 'monster'}
          cardValue={card.value}
          alt={card.name[lang]}
          className={`transition-transform duration-150 ${
            artMode === 'svg'
              ? `object-contain drop-shadow-[0_1px_1px_rgba(26,23,20,0.2)] ${
                  compact
                    ? 'h-14 w-14 sm:h-16 sm:w-16'
                    : 'h-[57cqw] w-[57cqw] max-h-full max-w-full group-hover:scale-105'
                }`
              : `rounded-[3px] object-cover shadow-sm ${
                  compact
                    ? 'h-16 w-16 sm:h-20 sm:w-20'
                    : 'aspect-square h-[70cqw] w-[70cqw] max-h-full max-w-full group-hover:scale-[1.03]'
                }`
          }`}
          fallback={
            <div className={`font-display text-3xl font-bold ${suitTextColor}`}>
              {card.rankLabel}
              {suitSymbol}
            </div>
          }
        />
      </div>

      {/* Bottom nameplate & live forecast strip */}
      <div className="relative z-10 px-0.5">
        <div className="border-t border-[var(--card-divider)] pt-[clamp(0.375rem,2.4cqw,0.6rem)]">
          <div className="flex items-end justify-between gap-1">
            <div className="min-w-0">
              <p
                className={`font-display truncate font-bold leading-tight text-[var(--card-ink-strong)] ${
                  compact ? 'text-[10px] sm:text-xs' : 'text-[clamp(0.75rem,6.6cqw,1.18rem)]'
                }`}
              >
                {card.name[lang]}
              </p>
              {!compact && (
                <p className="truncate text-[clamp(0.6875rem,5.5cqw,0.95rem)] italic text-[var(--card-ink-muted)]">
                  {card.subtitle[lang]}
                </p>
              )}
            </div>
            <span
              aria-hidden="true"
              className={`font-display shrink-0 font-bold leading-none ${suitTextColor} ${
                compact ? 'text-sm' : 'text-[clamp(0.875rem,7.2cqw,1.35rem)]'
              }`}
            >
              {suitSymbol}
            </span>
          </div>
          {renderPreviewStrip()}
          {!preview && !compact && card.category === 'monster' && card.stratum === 4 && (
            <p className="mt-[clamp(0.25rem,1.8cqw,0.45rem)] truncate text-[clamp(0.625rem,5cqw,0.85rem)] font-semibold text-[var(--card-boss-note)]">
              {lang === 'pt' ? 'Corte Sombria · Dano inevitável' : 'Blood Court · Unavoidable dmg'}
            </p>
          )}
          {!preview && !compact && card.category === 'weapon' && (
            <p className="mt-[clamp(0.25rem,1.8cqw,0.45rem)] truncate text-[clamp(0.625rem,5cqw,0.85rem)] text-[var(--card-weapon-note)]">
              {t.weaponEquipped.split(' ')[0]} · {card.value}
            </p>
          )}
        </div>
      </div>
    </motion.button>
  );
}
