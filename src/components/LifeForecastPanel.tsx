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

  const renderForecastSummary = () => {
    if (!preview) {
      return (
        <p className="truncate text-[11px] text-[#9b9180]" title={t.forecastIdle}>
          {potionUsedThisTurn ? t.potionUsedTag : t.forecastIdle}
        </p>
      );
    }

    const { card } = preview;

    if (card.category === 'monster') {
      const modeLabel =
        preview.effectiveMode === 'weapon'
          ? t.combatModeWeapon
          : t.combatModeBarehanded;

      const ceilingNote =
        preview.effectiveMode === 'weapon' && preview.newWeaponCeiling !== null
          ? `${t.weaponCeilingBelow} ${preview.newWeaponCeiling}`
          : !preview.canUseWeapon && preview.currentWeaponCeiling !== null
            ? `${t.weaponBlockedRule} ${preview.currentWeaponCeiling}`
            : null;

      return (
        <div className="space-y-0.5 text-[11px] leading-tight">
          <div className="flex items-center gap-1.5 truncate">
            <span className="font-display truncate font-semibold text-[#f3ead8]">
              {card.name[lang]}
            </span>
            <span aria-hidden="true" className="text-[#6e6456]">·</span>
            <span className="shrink-0 text-[#cfc4b0]">{modeLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            {preview.isLethal ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#f87171] shrink-0">
                <Skull className="h-3 w-3" />
                {t.forecastLethal} (-{preview.damageTaken})
              </span>
            ) : preview.damageTaken > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-[#f87171] shrink-0">
                <ShieldAlert className="h-3 w-3" />
                -{preview.damageTaken} {t.forecastDamage}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-[#6ee7b7] shrink-0">
                <Sword className="h-3 w-3" />
                {t.forecastNoDamage}
              </span>
            )}
            {ceilingNote && (
              <>
                <span aria-hidden="true" className="text-[#6e6456]">·</span>
                <span className="truncate text-[#c89b3c]">{ceilingNote}</span>
              </>
            )}
          </div>
        </div>
      );
    }

    if (card.category === 'potion') {
      const wastedBecauseFullHp = preview.potionWasted && !potionUsedThisTurn && hp >= maxHp;
      return (
        <div className="space-y-0.5 text-[11px] leading-tight">
          <p className="font-display truncate font-semibold text-[#f3ead8]">
            {card.name[lang]}
          </p>
          <p
            className={`truncate font-medium ${
              preview.potionWasted
                ? 'text-[#d6b172]'
                : preview.healedAmount > 0
                  ? 'text-[#6ee7b7]'
                  : 'text-[#b5ab99]'
            }`}
          >
            {wastedBecauseFullHp
              ? t.forecastFullHp
              : preview.potionWasted
                ? t.forecastPotionWasted
                : preview.healedAmount > 0
                  ? `+${preview.healedAmount} ${t.forecastHeal}`
                  : t.forecastFullHp}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-0.5 text-[11px] leading-tight">
        <p className="font-display truncate font-semibold text-[#f3ead8]">
          {card.name[lang]}
        </p>
        <p className="inline-flex max-w-full items-center gap-1 truncate font-medium text-[#e0bd72]">
          <Sparkles className="h-3 w-3 shrink-0" />
          <span className="truncate">
            {t.forecastEquipWeapon} {card.value})
            {preview.replacesWeapon ? ` · ${t.forecastReplaceWeapon}` : ''}
          </span>
        </p>
      </div>
    );
  };

  return (
    <section
      aria-live="polite"
      className="flex w-[192px] shrink-0 flex-col justify-between gap-2 px-1 sm:w-[214px] lg:w-[232px] 2xl:w-[272px]"
    >
      {/* Top row: Heart + HP numeric readout + live forecast arrow */}
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b7ad9a] 2xl:text-sm">
            <Heart className="h-3.5 w-3.5 fill-[#b91c1c] text-[#dc2626] self-center 2xl:h-4 2xl:w-4" />
            {t.hpLabel}
          </span>
          <div className="font-mono-num flex items-baseline gap-0.5">
            <span className="text-2xl font-bold leading-none tracking-tight text-[#f6efe0] 2xl:text-[28px]">
              {hp}
            </span>
            <span className="text-xs text-[#8a8070] 2xl:text-sm">/{maxHp}</span>
          </div>
        </div>

        {preview && (
          <div className="font-mono-num flex items-center gap-1 shrink-0">
            <ArrowRight className="h-3.5 w-3.5 text-[#a89e8c]" />
            <span
              className={`text-xl font-bold leading-none 2xl:text-2xl ${
                preview.isLethal || preview.nextHp < hp
                  ? 'text-[#f87171]'
                  : preview.nextHp > hp
                    ? 'text-[#4ade80]'
                    : 'text-[#e0bd72]'
              }`}
            >
              {preview.nextHp}
            </span>
          </div>
        )}
      </div>

      {/* Engraved HP bar with 4-tier health color + ghost damage/heal forecast band */}
      <div className="relative h-2.5 w-full overflow-hidden rounded-[2px] bg-[#0c0e10] ring-1 ring-[#eae2d0]/14 2xl:h-3">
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

      {/* Compact forecast explanation */}
      <div className="min-h-[28px] flex flex-col justify-center">
        {renderForecastSummary()}
      </div>
    </section>
  );
}
