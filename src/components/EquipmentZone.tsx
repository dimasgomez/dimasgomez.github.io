import { useLayoutEffect, useRef, useState } from 'react';
import { getSuitSymbol } from '../engine/bestiary';
import { CardArtMode, Language, ScoundrelCard } from '../engine/types';
import { Translations } from '../i18n/translations';
import { CardArtwork } from './CardArtwork';

interface EquipmentZoneProps {
  equippedWeapon: ScoundrelCard | null;
  slainStack: ScoundrelCard[];
  artMode: CardArtMode;
  lang: Language;
  t: Translations;
  maxWidth: number | null;
}

export function EquipmentZone({
  equippedWeapon,
  slainStack,
  artMode,
  lang,
  t,
  maxWidth,
}: EquipmentZoneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const weaponSlotRef = useRef<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<{ weaponW: number; padX: number }>({
    weaponW: 74,
    padX: 4,
  });

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const weaponEl = weaponSlotRef.current;
    if (!sectionEl || !weaponEl) return;

    const style = window.getComputedStyle(sectionEl);
    const padX = Math.ceil(
      (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0)
    );
    const weaponW = weaponEl.offsetWidth || 62;

    setMetrics((prev) =>
      prev.weaponW === weaponW && prev.padX === padX ? prev : { weaponW, padX }
    );
  }, [maxWidth, equippedWeapon, slainStack.length]);

  const lastSlain = slainStack.length > 0 ? slainStack[slainStack.length - 1] : null;
  const historySummary =
    slainStack.length > 0
      ? slainStack.map((m) => `${m.rankLabel}${getSuitSymbol(m.suit)}`).join(' → ')
      : '';
  const ceilingTitle = !equippedWeapon
    ? `${t.weaponUnarmed} (0)`
    : lastSlain
      ? `${t.weaponEquipped}: ${equippedWeapon.name[lang]} · ${t.weaponCeilingBelow} ${lastSlain.value} (${t.slainByWeapon}: ${slainStack.length} · ${historySummary})`
      : `${t.weaponEquipped}: ${equippedWeapon.name[lang]} · ${t.weaponCeilingAny}`;

  // Weapon sits larger & prominent on the left; smaller slain monster slot / stack overlaps
  // on top of its right edge, tightly stepped so covered cards expose their value/suit strip.
  const { weaponW, padX } = metrics;
  const monsterW = weaponW >= 80 ? 64 : weaponW >= 70 ? 58 : 48;
  const firstOffset = Math.round(weaponW * 0.74);
  const valueStripStep = weaponW >= 80 ? 26 : weaponW >= 70 ? 23 : 18;

  const totalSlain = slainStack.length;
  const innerBudget =
    maxWidth !== null ? Math.max(firstOffset + monsterW, maxWidth - padX) : firstOffset + monsterW;

  let visibleCount = totalSlain;
  let step = 0;
  let containerWidth = firstOffset + monsterW;

  if (totalSlain > 0) {
    const budgetForStack = Math.max(monsterW, innerBudget - firstOffset);
    const maxFit = Math.max(
      1,
      1 + Math.floor((budgetForStack - monsterW) / valueStripStep)
    );
    visibleCount = Math.min(totalSlain, maxFit);
    step = visibleCount > 1 ? valueStripStep : 0;
    containerWidth = firstOffset + (visibleCount - 1) * step + monsterW;
  }

  const hiddenCount = Math.max(0, totalSlain - visibleCount);
  const visibleSlain = hiddenCount > 0 ? slainStack.slice(hiddenCount) : slainStack;

  return (
    <section
      ref={sectionRef}
      title={ceilingTitle}
      className="flex shrink-0 items-center justify-center px-0.5"
    >
      <div
        className="relative h-[86px] sm:h-[104px] 2xl:h-[116px]"
        style={{ width: `${containerWidth}px` }}
      >
        {/* 1. Prominent Weapon (or Unarmed) card on the left */}
        <div
          ref={weaponSlotRef}
          className="absolute top-0 left-0 z-[1] h-[86px] w-[62px] sm:h-[104px] sm:w-[74px] 2xl:h-[116px] 2xl:w-[82px]"
        >
          {equippedWeapon ? (
            <div className="parchment-card engraved-frame relative flex h-full w-full flex-col justify-between rounded-[4px] border border-[#c89b3c]/75 p-1 shadow-[0_6px_16px_rgba(0,0,0,0.55)] ring-1 ring-[#c89b3c]/40 sm:p-1.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0.5 rounded-[3px] border border-[var(--card-inner-border-weapon)]"
              />
              {/* Keep rank + ♦ together on top-left so overlapping slain cards never obscure the suit */}
              <div className="relative z-10 flex items-center justify-between text-[var(--card-suit-red)]">
                <span className="inline-flex items-baseline gap-0.5 leading-none">
                  <span className="font-display text-xs font-bold sm:text-sm 2xl:text-base">
                    {equippedWeapon.rankLabel}
                  </span>
                  <span className="text-[11px] sm:text-xs">♦</span>
                </span>
              </div>
              <CardArtwork
                imagePath={equippedWeapon.imagePath}
                artMode={artMode}
                suit={equippedWeapon.suit}
                alt={equippedWeapon.name[lang]}
                className={`relative z-10 mx-auto h-9 w-9 sm:h-12 sm:w-12 2xl:h-13 2xl:w-13 ${
                  artMode === 'svg' ? 'object-contain' : 'rounded-[2px] object-cover'
                }`}
              />
              <div className="relative z-10 border-t border-[var(--card-divider)] pt-0.5">
                <p className="font-display truncate text-[7px] font-bold text-[var(--card-ink-strong)] sm:text-[8px] 2xl:text-[9px]">
                  {equippedWeapon.name[lang]}
                </p>
              </div>
            </div>
          ) : (
            <div className="relative flex h-full w-full flex-col justify-between rounded-[4px] border border-[var(--card-unarmed-border)] bg-[var(--card-unarmed-bg)] p-1 text-[var(--card-ink-strong)] shadow-md sm:p-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-xs font-bold leading-none sm:text-sm 2xl:text-base">
                  0
                </span>
                <span className="text-[10px] text-[var(--card-ink-muted)]">—</span>
              </div>
              <CardArtwork
                imagePath="/assets/cards/svg_n/unarmed_fist.svg"
                artMode={artMode}
                alt={t.weaponUnarmed}
                className="mx-auto h-9 w-9 object-contain opacity-90 sm:h-12 sm:w-12 2xl:h-13 2xl:w-13"
              />
              <div className="border-t border-[var(--card-divider)] pt-0.5">
                <p className="font-display truncate text-[7px] font-bold sm:text-[8px] 2xl:text-[9px]">
                  {t.weaponUnarmed}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 2. Slightly smaller Slain Monster cards (or empty slain slot) overlapped on top of the weapon to the right */}
        {visibleSlain.length > 0 ? (
          visibleSlain.map((monster, idx) => {
            const isLatest = idx === visibleSlain.length - 1;
            const showTruncatedBadgeLeft = idx === 0 && hiddenCount > 0 && visibleCount > 1;
            const showTotalBadgeOnLatest = isLatest && hiddenCount > 0 && visibleCount === 1;

            return (
              <div
                key={`${monster.id}-${hiddenCount + idx}`}
                title={
                  isLatest
                    ? `${monster.rankLabel}${getSuitSymbol(monster.suit)} ${monster.name[lang]} · ${t.weaponCeilingBelow} ${monster.value} (${t.slainByWeapon}: ${totalSlain})`
                    : `${monster.rankLabel}${getSuitSymbol(monster.suit)} ${monster.name[lang]}`
                }
                style={{
                  left: `${firstOffset + idx * step}px`,
                  zIndex: 10 + idx,
                }}
                className={`parchment-card absolute bottom-0 flex h-[72px] w-[48px] flex-col justify-between rounded-[4px] border p-1 text-[var(--card-ink-strong)] transition-[transform,filter] duration-150 sm:h-[86px] sm:w-[58px] sm:p-1 2xl:h-[96px] 2xl:w-[64px] 2xl:p-1.5 ${
                  isLatest
                    ? 'border-[#c89b3c] shadow-[0_4px_12px_rgba(0,0,0,0.6)] ring-1 ring-[#c89b3c]/60'
                    : 'border-[#eae2d0]/35 shadow-sm brightness-[0.86] hover:z-30 hover:-translate-y-1 hover:brightness-100'
                }`}
              >
                {isLatest ? (
                  <div className="flex items-center justify-between leading-none">
                    <span className="font-display text-[11px] font-bold sm:text-xs 2xl:text-sm">
                      {monster.rankLabel}
                    </span>
                    <span className="text-[10px] sm:text-[11px]">
                      {getSuitSymbol(monster.suit)}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-start leading-none">
                    <span className="font-display text-[11px] font-bold sm:text-xs 2xl:text-sm">
                      {monster.rankLabel}
                    </span>
                    <span className="mt-0.5 text-[9px] sm:text-[10px]">
                      {getSuitSymbol(monster.suit)}
                    </span>
                  </div>
                )}

                <CardArtwork
                  imagePath={monster.imagePath}
                  artMode={artMode}
                  suit={monster.suit}
                  isMonster
                  alt={monster.name[lang]}
                  className={`mx-auto h-7 w-7 sm:h-9 sm:w-9 2xl:h-10 2xl:w-10 ${
                    artMode === 'svg' ? 'object-contain' : 'rounded-[2px] object-cover'
                  }`}
                />

                <div className="flex items-center justify-between gap-0.5 border-t border-[var(--card-divider)] pt-0.5">
                  {showTruncatedBadgeLeft ? (
                    <span className="font-mono-num text-[8px] font-bold leading-none text-[#c89b3c] sm:text-[9px]">
                      +{hiddenCount}
                    </span>
                  ) : (
                    <p className="font-display min-w-0 truncate text-[6.5px] font-bold leading-tight sm:text-[7.5px] 2xl:text-[8.5px]">
                      {monster.name[lang]}
                    </p>
                  )}
                  {showTotalBadgeOnLatest && (
                    <span className="font-mono-num shrink-0 text-[8px] font-bold text-[#c89b3c]">
                      ×{totalSlain}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div
            title={equippedWeapon ? t.weaponCeilingAny : t.weaponUnarmed}
            style={{ left: `${firstOffset}px`, zIndex: 10 }}
            className="absolute bottom-0 flex h-[72px] w-[48px] flex-col items-center justify-center gap-1 rounded-[4px] border border-dashed border-[#eae2d0]/25 bg-[#12151a]/92 px-1 text-center shadow-md backdrop-blur-xs sm:h-[86px] sm:w-[58px] 2xl:h-[96px] 2xl:w-[64px]"
          >
            <span className="font-mono-num text-[10px] font-semibold text-[#c89b3c]/85 sm:text-[11px]">
              {equippedWeapon ? '∞' : '—'}
            </span>
            <span className="line-clamp-2 text-[7.5px] leading-tight text-[#9c9282] sm:text-[8.5px]">
              {equippedWeapon ? t.noSlainYet : t.weaponUnarmed}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
