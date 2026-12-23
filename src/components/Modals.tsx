import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  FileText,
  FlaskConical,
  RotateCcw,
  Skull,
  Swords,
  Trophy,
  Volume1,
  Volume2,
  X,
} from 'lucide-react';
import {
  getMonsterAudioProfile,
  getPotionAudioLabel,
  getWeaponAudioProfile,
} from '../audio/cardAudioCatalog';
import { soundEngine } from '../audio/soundEngine';
import {
  MONSTER_BLUEPRINTS,
  POTION_BLUEPRINTS,
  STRATA,
  WEAPON_BLUEPRINTS,
  getSuitSymbol,
} from '../engine/bestiary';
import { findStrongestPotionOrWeapon } from '../engine/cardArt';
import { pickDefeatTaunt, selectDefeatBosses } from '../engine/defeatTaunts';
import {
  PRISONERS_BY_VALUE,
  findHighestRescuedPrisoner,
  getPrisonerInfo,
} from '../engine/narration';
import { CardArtMode, GameState, Language, ScoundrelCard } from '../engine/types';
import { Translations } from '../i18n/translations';
import { CardArtwork } from './CardArtwork';
import { EndGameBackdropArt } from './EndGameBackdropArt';
import { MarkdownRenderer } from './MarkdownRenderer';

const ORIGINAL_RULES_MD_PATH = '/assets/aistudio/Scoundrel_869189aa.md';
const ORIGINAL_RULES_PDF_URL = 'http://stfj.net/art/2011/Scoundrel.pdf';
const PROJECT_GITHUB_URL = 'https://github.com/dimasgomez/scoundrel';

const VICTORY_SLIDESHOW_IMAGES = [
  '/assets/aistudio/img_20261212_202237_2_830c306f.png',
  '/assets/aistudio/img_20261212_203717_3_472890a3.png',
  '/assets/aistudio/img_20261212_202731_3_af3165ce.png',
  '/assets/aistudio/img_20261212_203226_2_d0a793c0.png',
] as const;

const VICTORY_INTROS: Array<{ pt: string; en: string }> = [
  {
    pt: 'Você sai vitorioso da Masmorra! Seus feitos se espalham pelo reino!',
    en: 'You emerge victorious from the Dungeon! Your deeds spread across the realm!',
  },
  {
    pt: 'Você vence todos os monstros da masmorra. As tavernas já cantam seus feitos por todo o reino!',
    en: 'You defeat every monster in the dungeon. Taverns already sing your deeds across the realm!',
  },
  {
    pt: 'Você sai da masmorra com vida. Seus feitos se espalham por todo o reino!',
    en: 'You walk out of the dungeon alive. Your deeds spread across the realm!',
  },
  {
    pt: 'Você sai vitorioso da Masmorra! Sua fama corre pelas estradas do reino!',
    en: 'You emerge victorious from the Dungeon! Your fame races down every road in the realm!',
  },
  {
    pt: 'Você sobrevive à Masmorra! Seus feitos ecoam pelos quatro cantos do reino!',
    en: 'You survived the Dungeon! Your deeds echo across all four corners of the realm!',
  },
];

const VICTORY_IRONIC_QUOTES: Array<{ pt: string; en: string }> = [
  {
    pt: 'Você não achou nenhum tesouro, mas agora o **jovem monge** carrega a sua mochila.',
    en: 'You found no treasure, yet now the **young monk** carries your backpack.',
  },
  {
    pt: 'Você continua pobre, mas agora o **capitão da guarda** sempre te tira da cadeia!',
    en: 'You are still broke, yet now the **captain of the guard** always bails you out of jail!',
  },
  {
    pt: 'A **suma sacerdotisa** sempre coloca o seu nome na oração.',
    en: 'The **high priestess** always puts your name in her prayers.',
  },
  {
    pt: 'A **maga da fênix** te manda flores de fogo todos os anos.',
    en: 'The **phoenix mage** sends you flowers of fire every single year.',
  },
];

function renderHighlightedQuote(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#f3d487]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function VictorySlideshowBackdrop({
  startIndex,
  isRetracted,
}: {
  startIndex: number;
  isRetracted: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(
    startIndex % VICTORY_SLIDESHOW_IMAGES.length
  );

  useEffect(() => {
    setActiveIndex(startIndex % VICTORY_SLIDESHOW_IMAGES.length);
  }, [startIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % VICTORY_SLIDESHOW_IMAGES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090b0f]"
    >
      {VICTORY_SLIDESHOW_IMAGES.map((src, idx) => {
        const active = idx === activeIndex;
        return (
          <img
            key={src}
            src={src}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-[1600ms] ease-in-out ${
              active
                ? isRetracted
                  ? 'scale-[1.03] opacity-100'
                  : 'scale-[1.02] opacity-85'
                : 'scale-100 opacity-0'
            }`}
          />
        );
      })}
      <div
        className={`absolute inset-0 bg-gradient-to-b from-[#07080b]/45 via-[#07080b]/20 to-[#07080b]/60 transition-opacity duration-500 ${
          isRetracted ? 'opacity-20' : 'opacity-100'
        }`}
      />
    </div>
  );
}

interface RulesModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
}

export function RulesModal({ open, t, onClose }: RulesModalProps) {
  const [activeTab, setActiveTab] = useState<'summary' | 'original'>('summary');
  const [originalMarkdown, setOriginalMarkdown] = useState<string | null>(null);
  const [loadingOriginal, setLoadingOriginal] = useState(false);

  useEffect(() => {
    if (!open || activeTab !== 'original' || originalMarkdown !== null) return;
    let cancelled = false;
    setLoadingOriginal(true);
    fetch(ORIGINAL_RULES_MD_PATH)
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (!cancelled) {
          setOriginalMarkdown(text);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOriginalMarkdown('');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingOriginal(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, activeTab, originalMarkdown]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.rulesModalTitle}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-[6px] border border-[#c89b3c]/35 bg-[#16191d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#eae2d0]/12 pb-4">
          <h2 className="font-display text-xl font-bold text-[#f6efe0]">
            {t.rulesModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-[4px] p-2 text-[#b8ae9c] transition-colors hover:bg-[#23272e] hover:text-[#f6efe0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive tab selector + direct links to original Markdown and PDF */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eae2d0]/10 pb-3.5">
          <div
            role="tablist"
            className="inline-flex items-center gap-1 rounded-[4px] border border-[#eae2d0]/12 bg-[#101215] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'summary'}
              onClick={() => setActiveTab('summary')}
              className={`rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'summary'
                  ? 'bg-[#c89b3c] text-[#14110e]'
                  : 'text-[#bdb29f] hover:text-[#f6efe0]'
              }`}
            >
              {t.rulesTabSummary}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'original'}
              onClick={() => setActiveTab('original')}
              className={`rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'original'
                  ? 'bg-[#c89b3c] text-[#14110e]'
                  : 'text-[#bdb29f] hover:text-[#f6efe0]'
              }`}
            >
              {t.rulesTabOriginal}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            <a
              href={ORIGINAL_RULES_MD_PATH}
              download="Scoundrel.md"
              className="inline-flex items-center gap-1.5 text-[#e0bd72] underline decoration-[#c89b3c]/40 underline-offset-3 transition-colors hover:text-[#f6efe0]"
            >
              <span>{t.rulesOriginalMdLink}</span>
            </a>
            <a
              href={ORIGINAL_RULES_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#e0bd72] underline decoration-[#c89b3c]/40 underline-offset-3 transition-colors hover:text-[#f6efe0]"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span>{t.rulesOriginalPdfLink}</span>
            </a>
          </div>
        </div>

        {activeTab === 'summary' ? (
          <div className="mt-5 space-y-5">
            {t.rulesSections.map((section, idx) => (
              <div key={section.heading} className="space-y-1.5">
                <h3 className="font-display text-sm font-bold tracking-wide text-[#e0bd72]">
                  0{idx + 1}. {section.heading}
                </h3>
                <p className="text-sm leading-relaxed text-[#d3cab8]">{section.body}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            {loadingOriginal ? (
              <p className="py-8 text-center text-xs text-[#9c9282]">
                {t.rulesLoadingOriginal}
              </p>
            ) : (
              <div className="max-h-[52vh] overflow-y-auto pr-1">
                <MarkdownRenderer markdown={originalMarkdown ?? ''} />
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-[#eae2d0]/12 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-[#c89b3c]/60 bg-[#c89b3c] px-5 py-2 text-xs font-semibold text-[#14110e] hover:bg-[#e0b85c] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface BestiaryModalProps {
  open: boolean;
  lang: Language;
  artMode: CardArtMode;
  t: Translations;
  onClose: () => void;
}

export function BestiaryModal({ open, lang, artMode, t, onClose }: BestiaryModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.bestiaryModalTitle}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-[6px] border border-[#c89b3c]/35 bg-[#16191d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#eae2d0]/12 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f6efe0]">
              {t.bestiaryModalTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#b7ad9a]">
              {t.bestiaryIntro}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-[4px] p-2 text-[#b8ae9c] transition-colors hover:bg-[#23272e] hover:text-[#f6efe0] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-8">
          {STRATA.map((stratum) => {
            const monsters = MONSTER_BLUEPRINTS.filter((m) => m.stratum === stratum.id);
            return (
              <section key={stratum.id} className="space-y-3">
                <div className="border-b border-[#eae2d0]/10 pb-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#e0bd72]">
                      {stratum.title[lang]}
                    </h3>
                    <span className="font-mono-num text-xs text-[#9c9282]">
                      {stratum.ranks}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#b7ad9a]">
                    {stratum.description[lang]}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {monsters.flatMap((monster) => {
                    const audioProfile = getMonsterAudioProfile(monster.value);
                    const variants: Array<{
                      suit: 'clubs' | 'spades';
                      symbol: '♣' | '♠';
                      info: typeof monster.clubs;
                    }> = [
                      { suit: 'clubs', symbol: '♣', info: monster.clubs },
                      { suit: 'spades', symbol: '♠', info: monster.spades },
                    ];

                    return variants.map(({ suit, symbol, info }) => (
                      <div
                        key={`${monster.value}-${suit}`}
                        className="flex flex-col justify-between gap-2.5 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026] p-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="parchment-card flex h-[76px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] p-1">
                            <CardArtwork
                              imagePath={monster.imagePath}
                              artMode={artMode}
                              suit={suit}
                              isMonster
                              alt={info.name[lang]}
                              className={`h-full w-full ${
                                artMode === 'svg'
                                  ? 'object-contain'
                                  : 'rounded-[2px] object-cover'
                              }`}
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-display text-xs font-bold text-[#f6efe0]">
                                {monster.rankLabel}
                                {symbol} · {monster.value}
                              </span>
                              <span className="truncate text-[10px] text-[#a59b89]">
                                {audioProfile.entranceLabel[lang]}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#efe6d5]">
                              {info.name[lang]}
                            </p>
                            <p className="text-[11px] text-[#c89b3c]/85">
                              {info.subtitle[lang]}
                            </p>
                            <p className="text-[11px] leading-snug text-[#a59b89]">
                              {info.lore[lang]}
                            </p>
                          </div>
                        </div>

                        {/* Individual card sound audition controls (suit/gender specific with archetype fallback) */}
                        <div className="flex items-center gap-2 border-t border-[#eae2d0]/8 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              soundEngine.playMonsterByValueAndSuit(monster.value, suit, 'enter')
                            }
                            className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Volume2 className="h-3 w-3 text-[#c89b3c]" />
                            <span>{t.audioEntrance}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              soundEngine.playMonsterByValueAndSuit(monster.value, suit, 'battle')
                            }
                            className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Swords className="h-3 w-3 text-[#c89b3c]" />
                            <span>{t.audioBattle}</span>
                          </button>
                        </div>
                      </div>
                    ));
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end border-t border-[#eae2d0]/12 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-[#c89b3c]/60 bg-[#c89b3c] px-5 py-2 text-xs font-semibold text-[#14110e] hover:bg-[#e0b85c] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface PotionsWeaponsModalProps {
  open: boolean;
  lang: Language;
  artMode: CardArtMode;
  t: Translations;
  onClose: () => void;
}

export function PotionsWeaponsModal({
  open,
  lang,
  artMode,
  t,
  onClose,
}: PotionsWeaponsModalProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'potions' | 'weapons'>('all');

  if (!open) return null;

  const corridorPotions = POTION_BLUEPRINTS.filter((p) => p.value <= 5);
  const captivePotions = POTION_BLUEPRINTS.filter((p) => p.value >= 6);
  const earlyWeapons = WEAPON_BLUEPRINTS.filter((w) => w.value <= 5);
  const deepWeapons = WEAPON_BLUEPRINTS.filter((w) => w.value >= 6);

  const showPotions = activeTab === 'all' || activeTab === 'potions';
  const showWeapons = activeTab === 'all' || activeTab === 'weapons';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.arsenalModalTitle}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-[6px] border border-[#c89b3c]/35 bg-[#16191d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#eae2d0]/12 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f6efe0]">
              {t.arsenalModalTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#b7ad9a]">
              {t.arsenalIntro}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-[4px] p-2 text-[#b8ae9c] transition-colors hover:bg-[#23272e] hover:text-[#f6efe0] cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Category filter tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eae2d0]/10 pb-3.5">
          <div
            role="tablist"
            aria-label={t.arsenalModalTitle}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[#eae2d0]/12 bg-[#101215] p-1"
          >
            {(
              [
                { id: 'all', label: t.arsenalTabAll },
                { id: 'potions', label: t.arsenalTabPotions },
                { id: 'weapons', label: t.arsenalTabWeapons },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-[3px] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#c89b3c] text-[#14110e]'
                    : 'text-[#bdb29f] hover:text-[#f6efe0]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showPotions && (
              <button
                type="button"
                onClick={() => soundEngine.playPotionByValue(2, true)}
                className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume1 className="h-3.5 w-3.5 text-[#c89b3c]" />
                <span>{t.arsenalAudioWasted}</span>
              </button>
            )}
            {showWeapons && (
              <button
                type="button"
                onClick={() => soundEngine.playHoverCategory('weapon')}
                className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume1 className="h-3.5 w-3.5 text-[#c89b3c]" />
                <span>{t.arsenalAudioWeaponHover}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-8">
          {/* POTIONS: Corridor Alchemy (2♥–5♥) */}
          {showPotions && (
            <section className="space-y-3">
              <div className="border-b border-[#eae2d0]/10 pb-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#e0bd72]">
                    {t.arsenalPotionsCorridorTitle}
                  </h3>
                  <span className="font-mono-num text-xs text-[#9c9282]">2♥ – 5♥</span>
                </div>
                <p className="mt-1 text-xs text-[#b7ad9a]">{t.arsenalPotionsCorridorDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {corridorPotions.map((potion) => {
                  const soundLabel = getPotionAudioLabel(potion.value);
                  return (
                    <div
                      key={`potion-${potion.value}`}
                      className="flex flex-col justify-between gap-2.5 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026] p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="parchment-card flex h-[76px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] p-1">
                          <CardArtwork
                            imagePath={potion.imagePath}
                            artMode={artMode}
                            suit="hearts"
                            isMonster={false}
                            cardValue={potion.value}
                            alt={potion.name[lang]}
                            className={`h-full w-full ${
                              artMode === 'svg'
                                ? 'object-contain'
                                : 'rounded-[2px] object-cover'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display font-mono-num text-xs font-bold text-[#f6efe0]">
                              {potion.value}
                              <span className="text-[#ef4444]">♥</span> · +{potion.value}{' '}
                              {t.hpLabel}
                            </span>
                            <span className="truncate text-[10px] text-[#a59b89]">
                              {soundLabel[lang]}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#efe6d5]">
                            {potion.name[lang]}
                          </p>
                          <p className="text-[11px] text-[#c89b3c]/85">
                            {potion.subtitle[lang]}
                          </p>
                          <p className="text-[11px] leading-snug text-[#a59b89]">
                            {potion.lore[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#eae2d0]/8 pt-2">
                        <button
                          type="button"
                          onClick={() => soundEngine.playPotionByValue(potion.value, false)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioDrink}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => soundEngine.playPotionHoverByValue(potion.value)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Volume1 className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioHover}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* POTIONS: Deep Captives & Rare Elixirs (6♥–10♥) */}
          {showPotions && (
            <section className="space-y-3">
              <div className="border-b border-[#eae2d0]/10 pb-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#e0bd72]">
                    {t.arsenalPotionsCaptivesTitle}
                  </h3>
                  <span className="font-mono-num text-xs text-[#9c9282]">6♥ – 10♥</span>
                </div>
                <p className="mt-1 text-xs text-[#b7ad9a]">{t.arsenalPotionsCaptivesDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {captivePotions.map((potion) => {
                  const prisoner = PRISONERS_BY_VALUE[potion.value];
                  const soundLabel = getPotionAudioLabel(potion.value);
                  return (
                    <div
                      key={`potion-${potion.value}`}
                      className="flex flex-col justify-between gap-2.5 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026] p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="parchment-card flex h-[76px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] p-1">
                          <CardArtwork
                            imagePath={potion.imagePath}
                            artMode={artMode}
                            suit="hearts"
                            isMonster={false}
                            cardValue={potion.value}
                            alt={prisoner ? prisoner.title[lang] : potion.name[lang]}
                            className={`h-full w-full ${
                              artMode === 'svg'
                                ? 'object-contain'
                                : 'rounded-[2px] object-cover object-top'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display font-mono-num text-xs font-bold text-[#f6efe0]">
                              {potion.value}
                              <span className="text-[#ef4444]">♥</span> · +{potion.value}{' '}
                              {t.hpLabel}
                            </span>
                            <span className="truncate text-[10px] text-[#a59b89]">
                              {soundLabel[lang]}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#efe6d5]">
                            {prisoner ? prisoner.title[lang] : potion.name[lang]}
                          </p>
                          <p className="text-[11px] text-[#c89b3c]/85">
                            {potion.name[lang]} · {potion.subtitle[lang]}
                          </p>
                          <p className="text-[11px] leading-snug text-[#a59b89]">
                            {potion.lore[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#eae2d0]/8 pt-2">
                        <button
                          type="button"
                          onClick={() => soundEngine.playPotionByValue(potion.value, false)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioRescue}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => soundEngine.playPotionHoverByValue(potion.value)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Volume1 className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioHover}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* WEAPONS: Threshold & Catacomb Iron (2♦–5♦) */}
          {showWeapons && (
            <section className="space-y-3">
              <div className="border-b border-[#eae2d0]/10 pb-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#e0bd72]">
                    {t.arsenalWeaponsEarlyTitle}
                  </h3>
                  <span className="font-mono-num text-xs text-[#9c9282]">2♦ – 5♦</span>
                </div>
                <p className="mt-1 text-xs text-[#b7ad9a]">{t.arsenalWeaponsEarlyDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {earlyWeapons.map((weapon) => {
                  const audioProfile = getWeaponAudioProfile(weapon.value);
                  return (
                    <div
                      key={`weapon-${weapon.value}`}
                      className="flex flex-col justify-between gap-2.5 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026] p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="parchment-card flex h-[76px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] p-1">
                          <CardArtwork
                            imagePath={weapon.imagePath}
                            artMode={artMode}
                            suit="diamonds"
                            isMonster={false}
                            cardValue={weapon.value}
                            alt={weapon.name[lang]}
                            className={`h-full w-full ${
                              artMode === 'svg'
                                ? 'object-contain'
                                : 'rounded-[2px] object-cover'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display font-mono-num text-xs font-bold text-[#f6efe0]">
                              {weapon.value}
                              <span className="text-[#ef4444]">♦</span> · {t.arsenalPowerLabel}{' '}
                              {weapon.value}
                            </span>
                            <span className="truncate text-[10px] text-[#a59b89]">
                              {audioProfile.soundLabel[lang]}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#efe6d5]">
                            {weapon.name[lang]}
                          </p>
                          <p className="text-[11px] text-[#c89b3c]/85">
                            {weapon.subtitle[lang]} · {t.arsenalUnscathedPrefix} {weapon.value}♣/♠{' '}
                            {t.arsenalUnscathedSuffix}
                          </p>
                          <p className="text-[11px] leading-snug text-[#a59b89]">
                            {weapon.lore[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#eae2d0]/8 pt-2">
                        <button
                          type="button"
                          onClick={() => soundEngine.playWeaponByValue(weapon.value)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Swords className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioEquip}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* WEAPONS: Noble Steel & Abyssal Relics (6♦–10♦) */}
          {showWeapons && (
            <section className="space-y-3">
              <div className="border-b border-[#eae2d0]/10 pb-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#e0bd72]">
                    {t.arsenalWeaponsDeepTitle}
                  </h3>
                  <span className="font-mono-num text-xs text-[#9c9282]">6♦ – 10♦</span>
                </div>
                <p className="mt-1 text-xs text-[#b7ad9a]">{t.arsenalWeaponsDeepDesc}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {deepWeapons.map((weapon) => {
                  const audioProfile = getWeaponAudioProfile(weapon.value);
                  return (
                    <div
                      key={`weapon-${weapon.value}`}
                      className="flex flex-col justify-between gap-2.5 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026] p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="parchment-card flex h-[76px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] p-1">
                          <CardArtwork
                            imagePath={weapon.imagePath}
                            artMode={artMode}
                            suit="diamonds"
                            isMonster={false}
                            cardValue={weapon.value}
                            alt={weapon.name[lang]}
                            className={`h-full w-full ${
                              artMode === 'svg'
                                ? 'object-contain'
                                : 'rounded-[2px] object-cover'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display font-mono-num text-xs font-bold text-[#f6efe0]">
                              {weapon.value}
                              <span className="text-[#ef4444]">♦</span> · {t.arsenalPowerLabel}{' '}
                              {weapon.value}
                            </span>
                            <span className="truncate text-[10px] text-[#a59b89]">
                              {audioProfile.soundLabel[lang]}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#efe6d5]">
                            {weapon.name[lang]}
                          </p>
                          <p className="text-[11px] text-[#c89b3c]/85">
                            {weapon.subtitle[lang]} · {t.arsenalUnscathedPrefix} {weapon.value}♣/♠{' '}
                            {t.arsenalUnscathedSuffix}
                          </p>
                          <p className="text-[11px] leading-snug text-[#a59b89]">
                            {weapon.lore[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#eae2d0]/8 pt-2">
                        <button
                          type="button"
                          onClick={() => soundEngine.playWeaponByValue(weapon.value)}
                          className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/14 bg-[#14171b] px-2.5 py-1 text-[11px] text-[#cfc5b3] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Swords className="h-3 w-3 text-[#c89b3c]" />
                          <span>{t.arsenalAudioEquip}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-[#eae2d0]/12 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-[#c89b3c]/60 bg-[#c89b3c] px-5 py-2 text-xs font-semibold text-[#14110e] hover:bg-[#e0b85c] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface AboutModalProps {
  open: boolean;
  t: Translations;
  onClose: () => void;
}

const FREESOUND_CREDIT_URL = 'https://freesound.org/s/532906/';
const BENJAMIN_SCOUNDREL_URL = 'https://benjamin-t-brown.github.io/scoundrel/';
const DESCENT_PLAYSTORE_URL =
  'https://play.google.com/store/apps/details?id=com.scoundrelcardgame.app';

export function AboutModal({ open, t, onClose }: AboutModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.aboutModalTitle}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-[6px] border border-[#c89b3c]/35 bg-[#16191d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#eae2d0]/12 pb-4">
          <h2 className="font-display text-xl font-bold text-[#f6efe0]">
            {t.aboutModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-[4px] p-2 text-[#b8ae9c] transition-colors hover:bg-[#23272e] hover:text-[#f6efe0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-[#d3cab8]">
          {/* Intro & author */}
          <div className="space-y-2">
            <p className="text-[15px] leading-relaxed text-[#f6efe0]">{t.aboutIntro}</p>
            <p className="text-xs text-[#a89e8c]">
              Dimas Gomez, 2026 (GPL) ::{' '}
              <a
                href={PROJECT_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e0bd72] underline decoration-[#c89b3c]/45 underline-offset-3 transition-colors hover:text-[#f8f2e5]"
              >
                Github
              </a>
              {' · '}
              {t.aboutBasedUpon}
            </p>
          </div>

          {/* Credits */}
          <section className="space-y-2 border-t border-[#eae2d0]/10 pt-4">
            <h3 className="font-display text-xs font-bold tracking-wider text-[#e0bd72] uppercase">
              {t.aboutCreditsHeading}
            </h3>
            <div className="rounded-[4px] border border-[#eae2d0]/10 bg-[#121519] px-3.5 py-2.5 text-xs leading-relaxed text-[#cfc5b3]">
              <p className="font-medium text-[#efe6d5]">
                Logan Sky — Cave Encounter.wav{' '}
                <span className="font-normal text-[#a89e8c]">by LoganSky2</span>
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#9c9282]">
                <a
                  href={FREESOUND_CREDIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#e0bd72] underline decoration-[#c89b3c]/40 underline-offset-2 transition-colors hover:text-[#f6efe0]"
                >
                  <span>freesound.org/s/532906</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <span>·</span>
                <span>License: Attribution NonCommercial 4.0</span>
              </div>
            </div>
          </section>

          {/* Other Scoundrel versions */}
          <section className="space-y-2 border-t border-[#eae2d0]/10 pt-4">
            <h3 className="font-display text-xs font-bold tracking-wider text-[#e0bd72] uppercase">
              {t.aboutOtherVersionsHeading}
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href={BENJAMIN_SCOUNDREL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-[#eae2d0]/10 bg-[#1c2026] px-3.5 py-2.5 transition-colors hover:border-[#c89b3c]/55"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#f3ead8]">
                      Benjamin T. Brown&apos;s Scoundrel
                    </span>
                    <span className="ml-1.5 text-[#a89e8c]">
                      {t.aboutVersionBenjaminNote}
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#c89b3c]" />
                </a>
              </li>
              <li>
                <a
                  href={DESCENT_PLAYSTORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-[#eae2d0]/10 bg-[#1c2026] px-3.5 py-2.5 transition-colors hover:border-[#c89b3c]/55"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#f3ead8]">Descent</span>
                    <span className="ml-1.5 text-[#a89e8c]">
                      {t.aboutVersionDescentNote}
                    </span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#c89b3c]" />
                </a>
              </li>
            </ul>
          </section>

          {/* Files & references */}
          <section className="space-y-2 border-t border-[#eae2d0]/10 pt-4">
            <h3 className="font-display text-xs font-bold tracking-wider text-[#e0bd72] uppercase">
              {t.aboutLinksHeading}
            </h3>
            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <a
                href={ORIGINAL_RULES_MD_PATH}
                download="Scoundrel.md"
                className="flex items-center justify-between gap-2 rounded-[4px] border border-[#eae2d0]/10 bg-[#1c2026] px-3.5 py-2.5 text-[#e7decb] transition-colors hover:border-[#c89b3c]/55 hover:text-[#f6efe0]"
              >
                <span className="truncate">{t.aboutOriginalMdLabel}</span>
                <FileText className="h-3.5 w-3.5 shrink-0 text-[#c89b3c]" />
              </a>
              <a
                href={ORIGINAL_RULES_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-[4px] border border-[#eae2d0]/10 bg-[#1c2026] px-3.5 py-2.5 text-[#e7decb] transition-colors hover:border-[#c89b3c]/55 hover:text-[#f6efe0]"
              >
                <span className="truncate">{t.aboutOriginalPdfLabel}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#c89b3c]" />
              </a>
            </div>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#eae2d0]/12 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-[#c89b3c]/60 bg-[#c89b3c] px-5 py-2 text-xs font-semibold text-[#14110e] hover:bg-[#e0b85c] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  open: boolean;
  t: Translations;
  fleeButtonRetractEnabled: boolean;
  showMoonRetractButton: boolean;
  perimeterRetractEnabled: boolean;
  showFooterCards: boolean;
  onToggleFleeButtonRetract: () => void;
  onToggleMoonRetractButton: () => void;
  onTogglePerimeterRetract: () => void;
  onToggleFooterCards: () => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  t,
  fleeButtonRetractEnabled,
  showMoonRetractButton,
  perimeterRetractEnabled,
  showFooterCards,
  onToggleFleeButtonRetract,
  onToggleMoonRetractButton,
  onTogglePerimeterRetract,
  onToggleFooterCards,
  onClose,
}: SettingsModalProps) {
  if (!open) return null;

  const options = [
    {
      id: 'setting-flee-retract',
      checked: fleeButtonRetractEnabled,
      label: t.settingsFleeRetractLabel,
      desc: t.settingsFleeRetractDesc,
      onChange: onToggleFleeButtonRetract,
    },
    {
      id: 'setting-moon-retract',
      checked: showMoonRetractButton,
      label: t.settingsMoonRetractLabel,
      desc: t.settingsMoonRetractDesc,
      onChange: onToggleMoonRetractButton,
    },
    {
      id: 'setting-perimeter-retract',
      checked: perimeterRetractEnabled,
      label: t.navPerimeterRetract,
      desc: t.settingsPerimeterRetractDesc,
      onChange: onTogglePerimeterRetract,
    },
    {
      id: 'setting-footer-cards',
      checked: showFooterCards,
      label: t.navFooterCards,
      desc: t.settingsFooterCardsDesc,
      onChange: onToggleFooterCards,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsModalTitle}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-md overflow-y-auto rounded-[6px] border border-[#c89b3c]/35 bg-[#16191d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#eae2d0]/12 pb-4">
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#f6efe0]">
            <span aria-hidden="true" className="text-[#c89b3c]">&#9881;</span>
            <span>{t.settingsModalTitle}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-[4px] p-2 text-[#b8ae9c] transition-colors hover:bg-[#23272e] hover:text-[#f6efe0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-5 space-y-2.5">
          {options.map((opt) => (
            <label
              key={opt.id}
              htmlFor={opt.id}
              className="flex items-start gap-3 rounded-[5px] border border-[#eae2d0]/10 bg-[#1c2026]/85 px-3.5 py-3 transition-colors hover:border-[#c89b3c]/40 cursor-pointer"
            >
              <input
                id={opt.id}
                type="checkbox"
                checked={opt.checked}
                onChange={opt.onChange}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#c89b3c] cursor-pointer"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-[#f3ead8]">
                  {opt.label}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[#a89e8c]">
                  {opt.desc}
                </span>
              </span>
            </label>
          ))}
        </div>

        <div className="flex justify-end border-t border-[#eae2d0]/12 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] border border-[#c89b3c]/60 bg-[#c89b3c] px-5 py-2 text-xs font-semibold text-[#14110e] hover:bg-[#e0b85c] cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

interface EndGameOverlayProps {
  state: GameState;
  lang: Language;
  artMode: CardArtMode;
  t: Translations;
  bestScore: number | null;
  isRetracted?: boolean;
  victoryNonce?: number;
  justUnlockedArsenal?: boolean;
  onOpenArsenal?: () => void;
  onPlayAgain: () => void;
}

export function EndGameOverlay({
  state,
  lang,
  artMode,
  t,
  bestScore,
  isRetracted = false,
  victoryNonce = 0,
  justUnlockedArsenal = false,
  onOpenArsenal,
  onPlayAgain,
}: EndGameOverlayProps) {
  const isEndPhase = state.phase === 'VICTORY' || state.phase === 'DEFEAT';
  const isVictory = state.phase === 'VICTORY';
  const victoryCardHitBoxRef = useRef<HTMLDivElement | null>(null);
  const [victoryCardHidden, setVictoryCardHidden] = useState(false);

  // Victory opens with the card visible; moving the mouse outside the card box hides it
  // completely to showcase the widescreen slideshow, and moving back inside reveals it again.
  useEffect(() => {
    if (!isVictory) {
      setVictoryCardHidden(false);
      return;
    }

    setVictoryCardHidden(false);

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const box = victoryCardHitBoxRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      setVictoryCardHidden(!inside);
    };

    const handleMouseLeave = () => {
      setVictoryCardHidden(true);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isVictory, victoryNonce]);

  const defeatBosses = useMemo(
    () => (state.phase === 'DEFEAT' ? selectDefeatBosses(state) : []),
    [state]
  );

  const highestRescuedPrisoner = useMemo(
    () => (state.phase === 'DEFEAT' ? findHighestRescuedPrisoner(state) : null),
    [state]
  );
  const rescuedPrisonerInfo = highestRescuedPrisoner
    ? getPrisonerInfo(highestRescuedPrisoner)
    : null;

  const fallbackCompanion = useMemo(() => {
    if (state.phase !== 'DEFEAT') return null;
    const activePool: ScoundrelCard[] = [
      ...state.room,
      ...(state.equippedWeapon ? [state.equippedWeapon] : []),
    ];
    return (
      findStrongestPotionOrWeapon(activePool) ??
      findStrongestPotionOrWeapon(state.discard)
    );
  }, [state]);

  const primaryBoss = defeatBosses[0] ?? null;
  const secondaryBoss = defeatBosses[1] ?? null;

  const defeatPresentation = useMemo(() => {
    if (state.phase !== 'DEFEAT') {
      return { taunt: null, soloSide: 'left' as const };
    }
    return {
      taunt: pickDefeatTaunt(primaryBoss, Math.random()),
      soloSide: (Math.random() < 0.5 ? 'left' : 'right') as 'left' | 'right',
    };
    // Re-roll only when a new defeat conclusion happens, keeping the same quote/side across PT/EN switches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, primaryBoss?.id, state.turnNumber, state.monstersSlainCount]);

  const victoryPresentation = useMemo(() => {
    if (state.phase !== 'VICTORY') {
      return {
        intro: VICTORY_INTROS[0],
        quote: VICTORY_IRONIC_QUOTES[0],
        slideStart: 0,
      };
    }
    return {
      intro: VICTORY_INTROS[Math.floor(Math.random() * VICTORY_INTROS.length)],
      quote: VICTORY_IRONIC_QUOTES[Math.floor(Math.random() * VICTORY_IRONIC_QUOTES.length)],
      slideStart: Math.floor(Math.random() * VICTORY_SLIDESHOW_IMAGES.length),
    };
    // Re-roll only when a new victory (or debug victory trigger) occurs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.turnNumber, state.monstersSlainCount, victoryNonce]);

  const defeatTaunt = defeatPresentation.taunt;
  const soloBossSide = defeatPresentation.soloSide;

  if (!isEndPhase || !state.score) {
    return null;
  }

  const { score } = state;

  // Build up to 2 backdrop figures on Defeat:
  // 1. Priority: defeating boss + highest rescued prisoner elixir (6♥–10♥), placed on opposite halves
  // 2. Fallback (no prisoner 6♥–10♥ rescued): 2 bosses (killer + strongest remaining blocker in room)
  // 3. Fallback (1 boss and no rescued prisoner): defeating boss + strongest potion or weapon available
  // 4. Final fallback: solo boss on a random half
  const splitBackdropCards: ScoundrelCard[] = !isVictory
    ? primaryBoss && highestRescuedPrisoner
      ? soloBossSide === 'left'
        ? [primaryBoss, highestRescuedPrisoner]
        : [highestRescuedPrisoner, primaryBoss]
      : defeatBosses.length >= 2 && primaryBoss && secondaryBoss
        ? [primaryBoss, secondaryBoss]
        : primaryBoss && fallbackCompanion
          ? soloBossSide === 'left'
            ? [primaryBoss, fallbackCompanion]
            : [fallbackCompanion, primaryBoss]
          : []
    : [];

  const isSplitTwoBackdrop = splitBackdropCards.length >= 2;
  const isSingleSideBoss =
    !isVictory && !isSplitTwoBackdrop && defeatBosses.length === 1 && primaryBoss !== null;
  const isSvgMode = artMode === 'svg';

  const isVictoryCardHidden = isVictory && (isRetracted || victoryCardHidden);

  const statsCard = (
    <div
      className={`relative z-20 max-h-[90vh] w-full overflow-y-auto rounded-[6px] border p-5 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all duration-500 sm:p-6 ${
        isVictory
          ? 'max-w-lg border-[#c89b3c]/45 bg-[#111419]/78'
          : 'max-w-lg border-[#c89b3c]/42 bg-[#0d0f13]/68'
      } ${
        isVictoryCardHidden
          ? 'pointer-events-none opacity-0'
          : isRetracted
            ? 'pointer-events-none scale-[0.97] opacity-[0.06]'
            : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full border ${
            isVictory
              ? 'border-[#c89b3c]/60 bg-[#c89b3c]/18 text-[#e0bd72]'
              : 'border-[#b91c1c]/65 bg-[#b91c1c]/20 text-[#f87171]'
          }`}
        >
          {isVictory ? <Trophy className="h-5 w-5" /> : <Skull className="h-5 w-5" />}
        </div>

        <h2 className="font-display mt-3 text-2xl font-bold text-[#f6efe0] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
          {isVictory ? t.victoryTitle : t.defeatTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#dfd6c3] sm:text-sm">
          {isVictory ? victoryPresentation.intro[lang] : t.defeatSubtitle}
        </p>

        {/* Randomized ironic epilogue on Victory (no quotation marks) */}
        {isVictory && (
          <div className="mt-4 w-full rounded-[5px] border border-[#c89b3c]/45 bg-[#15130f]/74 px-4 py-3 text-left shadow-inner">
            <p className="text-sm leading-relaxed text-[#f8efe0] sm:text-[15px]">
              {renderHighlightedQuote(victoryPresentation.quote[lang])}
            </p>
          </div>
        )}

        {/* Street Fighter / Samurai Shodown style dark-dungeon boss taunt */}
        {!isVictory && defeatTaunt && primaryBoss && (
          <blockquote className="mt-4 w-full rounded-[5px] border border-[#b91c1c]/45 bg-[#160e11]/72 px-4 py-3 text-left shadow-inner">
            <p className="text-sm leading-relaxed italic text-[#f8efe0] sm:text-[15px]">
              “{defeatTaunt[lang]}”
            </p>
            <footer className="mt-2 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-display font-semibold tracking-wide text-[#e0bd72]">
                — {primaryBoss.rankLabel}
                {getSuitSymbol(primaryBoss.suit)} · {primaryBoss.name[lang]}
              </span>
              <button
                type="button"
                onClick={() => soundEngine.playMonsterEntranceCard(primaryBoss, 0)}
                title={t.audioEntrance}
                aria-label={`${t.audioEntrance}: ${primaryBoss.name[lang]}`}
                className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/18 bg-[#121519]/80 px-2 py-0.5 text-[10px] text-[#d6cdb9] transition-colors hover:border-[#c89b3c]/70 hover:text-[#f8f2e5] cursor-pointer shrink-0"
              >
                <Volume2 className="h-3 w-3 text-[#c89b3c]" />
                <span>{t.audioEntrance}</span>
              </button>
            </footer>
          </blockquote>
        )}

        {/* Highest rescued prisoner (6♥–10♥) ironic epilogue */}
        {!isVictory && highestRescuedPrisoner && rescuedPrisonerInfo && (
          <div className="mt-3 flex w-full items-center gap-3 rounded-[5px] border border-[#c89b3c]/35 bg-[#151210]/74 px-3.5 py-2.5 text-left">
            <div className="h-[64px] w-[46px] shrink-0 overflow-hidden rounded-[4px] border border-[#c89b3c]/40 bg-[#121417]">
              <CardArtwork
                imagePath={highestRescuedPrisoner.imagePath}
                artMode={artMode}
                suit={highestRescuedPrisoner.suit}
                isMonster={false}
                cardValue={highestRescuedPrisoner.value}
                alt={rescuedPrisonerInfo.title[lang]}
                className={
                  isSvgMode
                    ? 'h-full w-full object-contain p-1'
                    : 'h-full w-full object-cover object-top'
                }
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs leading-relaxed text-[#f2e8d5] sm:text-[13px]">
                {rescuedPrisonerInfo.gameOverQuote[lang]}
              </p>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-num min-w-0 text-[10px] tracking-wide text-[#d4b064]">
                  {highestRescuedPrisoner.rankLabel}
                  {getSuitSymbol(highestRescuedPrisoner.suit)} · {rescuedPrisonerInfo.title[lang]} ·{' '}
                  {highestRescuedPrisoner.name[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => soundEngine.playPotionIntroCard(highestRescuedPrisoner, 0)}
                  title={t.audioEntrance}
                  aria-label={`${t.audioEntrance}: ${rescuedPrisonerInfo.title[lang]}`}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#eae2d0]/18 bg-[#121519]/80 px-2 py-0.5 text-[10px] text-[#d6cdb9] transition-colors hover:border-[#c89b3c]/70 hover:text-[#f8f2e5] cursor-pointer shrink-0"
                >
                  <Volume2 className="h-3 w-3 text-[#c89b3c]" />
                  <span>{t.audioEntrance}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 w-full border-y border-[#eae2d0]/14 py-3.5">
          <p className="text-[11px] tracking-wider text-[#b4aa98] uppercase">
            {t.finalScore}
          </p>
          <p
            className={`font-mono-num mt-1 text-4xl font-bold ${
              isVictory ? 'text-[#e0bd72]' : 'text-[#f87171]'
            }`}
          >
            {score.total > 0 ? `+${score.total}` : score.total}
          </p>
          {bestScore !== null && (
            <p className="font-mono-num mt-1 text-xs text-[#b4aa98]">
              {t.bestScore}: {bestScore > 0 ? `+${bestScore}` : bestScore}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-3.5 space-y-1.5 text-sm">
        <div className="flex items-center justify-between text-[#e2d9c8]">
          <dt>{t.remainingLife}</dt>
          <dd
            className={`font-mono-num font-semibold ${
              score.remainingHp < 0 ? 'text-[#f87171]' : ''
            }`}
          >
            {score.remainingHp} / 20
          </dd>
        </div>
        {score.potionBonus > 0 && (
          <div className="flex items-center justify-between text-[#6ee7b7]">
            <dt>{t.potionBonusLabel}</dt>
            <dd className="font-mono-num font-semibold">+{score.potionBonus}</dd>
          </div>
        )}
        <div className="flex items-center justify-between text-[#e2d9c8]">
          <dt>{t.monstersDefeatedLabel}</dt>
          <dd className="font-mono-num font-semibold">{state.monstersSlainCount}</dd>
        </div>
        <div className="flex items-center justify-between text-[#e2d9c8]">
          <dt>{t.roomsClearedLabel}</dt>
          <dd className="font-mono-num font-semibold">{state.roomsCleared}</dd>
        </div>
      </dl>

      {!isVictory && score.remainingMonsters.length > 0 && (
        <div className="mt-4 border-t border-[#eae2d0]/14 pt-3.5">
          <div className="flex items-center justify-between text-xs text-[#c2b8a6]">
            <span>
              {t.remainingMonstersLabel} ({score.remainingMonsters.length})
            </span>
            <span className="font-mono-num font-semibold text-[#f87171]">
              -{score.remainingMonsterSum}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#dcd2c0]">
            {score.remainingMonsters.map((m) => (
              <span key={m.id} className="font-mono-num">
                {m.rankLabel}
                {getSuitSymbol(m.suit)} ({m.value})
              </span>
            ))}
          </div>
        </div>
      )}

      {justUnlockedArsenal && onOpenArsenal && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#c89b3c]/25 pt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#dfd5c2]">
            <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#e0bd72]" />
            <span>{t.arsenalUnlockedNotice}</span>
          </span>
          <button
            type="button"
            onClick={onOpenArsenal}
            className="font-semibold text-[#e0bd72] underline decoration-[#c89b3c]/50 underline-offset-3 transition-colors hover:text-[#f8f2e5] whitespace-nowrap cursor-pointer"
          >
            {t.arsenalOpenUnlockedAction}
          </button>
        </div>
      )}

      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onPlayAgain}
          aria-keyshortcuts="Enter Space"
          className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] border border-[#c89b3c] bg-[#c89b3c] px-6 py-3 text-sm font-semibold text-[#13110e] transition-colors hover:bg-[#e0b85c] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{t.playAgain}</span>
          <span
            aria-hidden="true"
            className="font-mono-num ml-1 rounded-[2px] border border-[#13110e]/25 bg-[#13110e]/10 px-1.5 py-0.5 text-[10px] font-bold opacity-80"
          >
            {t.restartShortcutHint}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVictory ? t.victoryTitle : t.defeatTitle}
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-4 transition-all duration-500 ${
        isVictoryCardHidden
          ? 'bg-transparent backdrop-blur-none'
          : isRetracted
            ? 'bg-[#07080b]/15 backdrop-blur-none'
            : isVictory
              ? 'bg-[#07080b]/35 backdrop-blur-[1px]'
              : 'bg-[#07080b]/70 backdrop-blur-[2px]'
      }`}
    >
      {/* Widescreen Victory Slideshow Backdrop */}
      {isVictory && (
        <VictorySlideshowBackdrop
          startIndex={victoryPresentation.slideStart}
          isRetracted={isVictoryCardHidden}
        />
      )}
      {/* 2-Card Split-Screen Backdrop (Defeating Boss + Highest Rescued Prisoner, OR 2 Bosses) */}
      {isSplitTwoBackdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 grid grid-cols-1 overflow-hidden sm:grid-cols-2"
        >
          {splitBackdropCards.map((card, idx) => {
            const isMonsterCard = card.category === 'monster';
            const isWeaponCard = card.category === 'weapon';
            const prisonerMeta = card.category === 'potion' ? getPrisonerInfo(card) : null;
            const displayTitle = prisonerMeta ? prisonerMeta.title[lang] : card.name[lang];
            const displaySubtitle = prisonerMeta ? card.name[lang] : card.subtitle[lang];
            const rasterObjectPosition = isWeaponCard ? 'object-center' : 'object-top';

            return (
              <div key={card.id} className="relative h-full w-full overflow-hidden">
                <EndGameBackdropArt
                  card={card}
                  variant={isMonsterCard ? 'gloat' : 'escape'}
                  artMode={artMode}
                  alt={displayTitle}
                  isSvgMode={isSvgMode}
                  isRetracted={isRetracted}
                  baseClassName={
                    isSvgMode
                      ? `mx-auto h-full w-full max-w-[440px] object-contain p-10 transition-opacity duration-500 drop-shadow-[0_0_48px_rgba(185,28,28,0.45)] ${
                          isRetracted ? 'opacity-85' : 'opacity-45'
                        }`
                      : `h-full w-full object-cover ${rasterObjectPosition} transition-opacity duration-500 ${
                          isRetracted ? 'opacity-95' : 'opacity-78'
                        }`
                  }
                  slideClassName={
                    isSvgMode
                      ? 'absolute inset-0 mx-auto h-full w-full max-w-[440px] object-contain p-10 drop-shadow-[0_0_48px_rgba(185,28,28,0.45)]'
                      : `absolute inset-0 h-full w-full object-cover ${rasterObjectPosition}`
                  }
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isRetracted ? 'opacity-30' : 'opacity-100'
                  } ${
                    idx === 0
                      ? 'bg-gradient-to-r from-[#07080b]/25 via-transparent to-[#07080b]/75'
                      : 'bg-gradient-to-l from-[#07080b]/25 via-transparent to-[#07080b]/75'
                  }`}
                />
                {/* Subtle corner nameplate on wide screens */}
                <div
                  className={`absolute bottom-5 hidden max-w-[300px] flex-col rounded-[4px] border border-[#c89b3c]/30 bg-[#0c0e12]/72 px-3 py-2 backdrop-blur-xs transition-opacity duration-500 lg:flex ${
                    isRetracted ? 'opacity-45' : 'opacity-100'
                  } ${
                    idx === 0 ? 'left-6 text-left' : 'right-6 text-right'
                  }`}
                >
                  <span className="font-mono-num text-[10px] tracking-wider text-[#e0bd72] uppercase">
                    {card.rankLabel}
                    {getSuitSymbol(card.suit)} · {displaySubtitle}
                  </span>
                  <span className="font-display text-sm font-bold text-[#f6efe0]">
                    {displayTitle}
                  </span>
                </div>
              </div>
            );
          })}
          {/* Center vertical seam & edge readability vignette */}
          <div
            className={`pointer-events-none absolute inset-y-0 left-1/2 hidden w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#07080b]/85 to-transparent transition-opacity duration-500 sm:block ${
              isRetracted ? 'opacity-35' : 'opacity-100'
            }`}
          />
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07080b]/55 via-transparent to-[#07080b]/75 transition-opacity duration-500 ${
              isRetracted ? 'opacity-30' : 'opacity-100'
            }`}
          />
        </div>
      )}

      {/* 1-Boss Half-Screen Backdrop (randomly confined to left or right half) */}
      {isSingleSideBoss && primaryBoss && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 grid grid-cols-2 overflow-hidden"
        >
          {soloBossSide === 'right' && <div className="relative h-full w-full bg-[#07080b]/85" />}
          <div className="relative h-full w-full overflow-hidden">
            <EndGameBackdropArt
              card={primaryBoss}
              variant="gloat"
              artMode={artMode}
              alt={primaryBoss.name[lang]}
              isSvgMode={isSvgMode}
              isRetracted={isRetracted}
              baseClassName={
                isSvgMode
                  ? `mx-auto h-full w-full max-w-[440px] object-contain p-10 transition-opacity duration-500 drop-shadow-[0_0_48px_rgba(185,28,28,0.45)] ${
                      isRetracted ? 'opacity-85' : 'opacity-50'
                    }`
                  : `h-full w-full object-cover object-top transition-opacity duration-500 ${
                      isRetracted ? 'opacity-95' : 'opacity-80'
                    }`
              }
              slideClassName={
                isSvgMode
                  ? 'absolute inset-0 mx-auto h-full w-full max-w-[440px] object-contain p-10 drop-shadow-[0_0_48px_rgba(185,28,28,0.45)]'
                  : 'absolute inset-0 h-full w-full object-cover object-top'
              }
            />
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${
                isRetracted ? 'opacity-30' : 'opacity-100'
              } ${
                soloBossSide === 'left'
                  ? 'bg-gradient-to-r from-[#07080b]/20 via-transparent to-[#07080b]/92'
                  : 'bg-gradient-to-l from-[#07080b]/20 via-transparent to-[#07080b]/92'
              }`}
            />
            <div
              className={`absolute bottom-5 hidden max-w-[300px] flex-col rounded-[4px] border border-[#c89b3c]/30 bg-[#0c0e12]/72 px-3 py-2 backdrop-blur-xs transition-opacity duration-500 lg:flex ${
                isRetracted ? 'opacity-45' : 'opacity-100'
              } ${
                soloBossSide === 'left' ? 'left-6 text-left' : 'right-6 text-right'
              }`}
            >
              <span className="font-mono-num text-[10px] tracking-wider text-[#e0bd72] uppercase">
                {primaryBoss.rankLabel}
                {getSuitSymbol(primaryBoss.suit)} · {primaryBoss.subtitle[lang]}
              </span>
              <span className="font-display text-sm font-bold text-[#f6efe0]">
                {primaryBoss.name[lang]}
              </span>
            </div>
          </div>
          {soloBossSide === 'left' && <div className="relative h-full w-full bg-[#07080b]/85" />}
          <div
            className={`pointer-events-none absolute inset-y-0 left-1/2 w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#07080b]/90 to-transparent transition-opacity duration-500 ${
              isRetracted ? 'opacity-35' : 'opacity-100'
            }`}
          />
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07080b]/50 via-transparent to-[#07080b]/72 transition-opacity duration-500 ${
              isRetracted ? 'opacity-30' : 'opacity-100'
            }`}
          />
        </div>
      )}

      {/* Foreground Stage: solo boss leaves its half clear and places the translucent card on the opposite side; 2-boss split centers the card */}
      {isSingleSideBoss ? (
        <div
          className={`relative z-10 my-auto flex w-full max-w-[1320px] justify-center ${
            soloBossSide === 'left'
              ? 'lg:justify-end lg:pr-10 xl:pr-16'
              : 'lg:justify-start lg:pl-10 xl:pl-16'
          }`}
        >
          {statsCard}
        </div>
      ) : (
        <div className="relative z-10 my-auto flex w-full justify-center">
          <div ref={victoryCardHitBoxRef} className="w-full max-w-lg">
            {statsCard}
          </div>
        </div>
      )}
    </div>
  );
}
