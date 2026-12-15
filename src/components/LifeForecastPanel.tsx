import { ArrowRight, Heart, ShieldAlert, Skull, Sparkles, Sword } from 'lucide-react';
import { ActionPreview, Language } from '../engine/types';
import { Translations } from '../i18n/translations';

interface LifeForecastPanelProps {
  hp: number;
  maxHp: number;
  potionUsedThisTurn: boolean;
  preview: ActionPreview | null;
  lang: Language;
  t: Translations;
}

function getHpBarColorClass(hp: number): string {
  if (hp > 15) return 'bg-[#eab308]'; // Yellow (> 15)
  if (hp > 10) return 'bg-[#f97316]'; // Orange (11..15)
  if (hp > 5) return 'bg-[#dc2626]'; // Red (6..10)
  return 'bg-[#881337]'; // Crimson (< 6)
}

export function LifeForecastPanel({
  hp,
  maxHp,
  potionUsedThisTurn,
  preview,
  lang,
  t,
}: LifeForecastPanelProps) {
  const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const nextHpPercent = preview
    ? Math.max(0, Math.min(100, (preview.nextHp / maxHp) * 100))
    : hpPercent;

  const isDamagePreview = Boolean(preview && preview.nextHp < hp);
  const isHealPreview = Boolean(preview && preview.nextHp > hp);
  const hpBarColor = getHpBarColorClass(hp);

  const renderCompactForecast = () => {
    if (!preview) {
      return (
        <p
          className="truncate text-[10px] leading-tight text-[#9b9180] sm:text-[11px]"
          title={potionUsedThisTurn ? t.potionUsedTag : t.forecastIdle}
        >
          {potionUsedThisTurn ? t.potionUsedTag : `${hp}/${maxHp}`}
        </p>
      );
    }

    const { card } = preview;

    if (card.category === 'monster') {
      return (
        <div
          className="flex items-center justify-between gap-1 text-[10px] leading-tight sm:text-[11px]"
          title={`${card.name[lang]} · ${
            preview.effectiveMode === 'weapon' ? t.combatModeWeapon : t.combatModeBarehanded
          }`}
        >
          {preview.isLethal ? (
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#f87171] shrink-0">
              <Skull className="h-3 w-3 shrink-0" />-{preview.damageTaken}
            </span>
          ) : preview.damageTaken > 0 ? (
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#f87171] shrink-0">
              <ShieldAlert className="h-3 w-3 shrink-0" />-{preview.damageTaken}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 font-semibold text-[#6ee7b7] shrink-0">
              <Sword className="h-3 w-3 shrink-0" />0
            </span>
          )}
          <span className="font-mono-num inline-flex items-center gap-0.5 font-bold shrink-0">
            <ArrowRight className="h-2.5 w-2.5 text-[#a89e8c]" />
            <span
              className={
                preview.isLethal || preview.nextHp < hp
                  ? 'text-[#f87171]'
                  : 'text-[#e0bd72]'
              }
            >
              {preview.nextHp}
            </span>
          </span>
        </div>
      );
    }

    if (card.category === 'potion') {
      const wastedBecauseFullHp = preview.potionWasted && !potionUsedThisTurn && hp >= maxHp;
      return (
        <div
          className="flex items-center justify-between gap-1 text-[10px] leading-tight sm:text-[11px]"
          title={card.name[lang]}
        >
          <span
            className={`truncate font-semibold ${
              preview.potionWasted
                ? 'text-[#d6b172]'
                : preview.healedAmount > 0
                  ? 'text-[#6ee7b7]'
                  : 'text-[#b5ab99]'
            }`}
          >
            {wastedBecauseFullHp || preview.potionWasted
              ? '+0'
              : `+${preview.healedAmount}`}
          </span>
          <span className="font-mono-num inline-flex items-center gap-0.5 font-bold shrink-0">
            <ArrowRight className="h-2.5 w-2.5 text-[#a89e8c]" />
            <span className={preview.nextHp > hp ? 'text-[#4ade80]' : 'text-[#e0bd72]'}>
              {preview.nextHp}
            </span>
          </span>
        </div>
      );
    }

    return (
      <div
        className="flex items-center gap-1 text-[10px] leading-tight font-medium text-[#e0bd72] sm:text-[11px]"
        title={card.name[lang]}
      >
        <Sparkles className="h-3 w-3 shrink-0" />
        <span className="font-mono-num truncate">
          {card.rankLabel}♦
        </span>
      </div>
    );
  };

  return (
    <section
      aria-live="polite"
      className="flex w-[92px] shrink-0 flex-col justify-center gap-1.5 px-0.5 sm:w-[114px] 2xl:w-[130px]"
    >
      {/* Compact single-line readout: ♥️HP 20/20 */}
      <div className="flex items-baseline justify-between gap-1 whitespace-nowrap">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#b7ad9a] sm:text-xs">
          <Heart className="h-3 w-3 fill-[#b91c1c] text-[#dc2626] self-center shrink-0 sm:h-3.5 sm:w-3.5" />
          {t.hpLabel}
        </span>
        <div className="font-mono-num flex items-baseline">
          <span className="text-lg font-bold leading-none tracking-tight text-[#f6efe0] sm:text-xl 2xl:text-2xl">
            {hp}
          </span>
          <span className="text-[10px] text-[#8a8070] sm:text-xs">/{maxHp}</span>
        </div>
      </div>

      {/* Engraved HP bar sized to match ♥️HP 20/20 (~1/3 previous width) */}
      <div className="relative h-2 w-full overflow-hidden rounded-[2px] bg-[#0c0e10] ring-1 ring-[#eae2d0]/14 sm:h-2.5">
        <div
          className={`absolute inset-y-0 left-0 transition-[width,background-color] duration-200 ${hpBarColor}`}
          style={{ width: `${hpPercent}%` }}
        />
        {isDamagePreview && (
          <div
            className="absolute inset-y-0 bg-[#14090b]/75 ring-1 ring-inset ring-[#f87171]/80"
            style={{
              left: `${nextHpPercent}%`,
              width: `${hpPercent - nextHpPercent}%`,
            }}
          />
        )}
        {isHealPreview && (
          <div
            className="absolute inset-y-0 bg-[#4ade80]/85"
            style={{
              left: `${hpPercent}%`,
              width: `${nextHpPercent - hpPercent}%`,
            }}
          />
        )}
      </div>

      {/* Compact forecast line */}
      <div className="min-h-[16px] flex flex-col justify-center">
        {renderCompactForecast()}
      </div>
    </section>
  );
}
