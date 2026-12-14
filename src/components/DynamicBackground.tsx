import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  discoverDungeonFallbackBgs,
  discoverOpeningBackgrounds,
  findStrongestPotionOrWeapon,
  findTopItemsPrioritizingRescues,
  findTopMonsters,
  getCardBackdropCandidates,
  resolveFirstExistingImage,
} from '../engine/cardArt';
import { CardArtMode, GamePhase, ScoundrelCard } from '../engine/types';

interface DynamicBackgroundProps {
  phase: GamePhase;
  artMode: CardArtMode;
  room: readonly ScoundrelCard[];
  turnNumber: number;
  revealBackground?: boolean;
  isFleeing?: boolean;
}

/**
 * Returns a shuffled copy of `items`, preferring a first element different from `avoidFirst`
 * whenever more than one item exists so consecutive visits feel varied.
 */
function shufflePreferNew(items: readonly string[], avoidFirst: string | null): string[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (copy.length > 1 && avoidFirst && copy[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    const tmp = copy[0];
    copy[0] = copy[swapIdx];
    copy[swapIdx] = tmp;
  }
  return copy;
}

let lastOpeningUrl: string | null = null;
let lastDungeonFallbackUrl: string | null = null;

export function DynamicBackground({
  phase,
  artMode,
  room,
  turnNumber,
  revealBackground = false,
  isFleeing = false,
}: DynamicBackgroundProps) {
  const [openingVideos, setOpeningVideos] = useState<string[]>([]);
  const [openingVideoIndex, setOpeningVideoIndex] = useState(0);
  const [openingImages, setOpeningImages] = useState<string[]>([]);
  const [openingImageIndex, setOpeningImageIndex] = useState(0);
  const [roomBackdrop, setRoomBackdrop] = useState<{
    urls: string[];
    isMonster: boolean;
    soloSide: 'left' | 'right';
    soloMonsterId: string | null;
    slowFade: boolean;
  }>({ urls: [], isMonster: false, soloSide: 'left', soloMonsterId: null, slowFade: false });

  const slowSwapPendingRef = useRef(false);

  useEffect(() => {
    if (isFleeing) {
      slowSwapPendingRef.current = true;
    }
  }, [isFleeing]);

  // Opening screen background:
  // 1) Randomized preference for videos (open_bg_01.mp4, open_bg_02.mp4, open_bg_03.mp4, open_bg.mp4...)
  // 2) Automatic fallback to randomized images (open_bg_01.jpg, open_bg_02.jpg, bg_open.jpg...)
  // 3) Fallback to built-in dark CSS backdrop
  useEffect(() => {
    if (phase !== 'TITLE') return;
    let cancelled = false;

    const resolveOpening = async () => {
      const { videos, images } = await discoverOpeningBackgrounds();
      if (cancelled) return;

      const shuffledVideos = shufflePreferNew(videos, lastOpeningUrl);
      const shuffledImages = shufflePreferNew(images, lastOpeningUrl);

      if (shuffledVideos.length > 0) {
        lastOpeningUrl = shuffledVideos[0];
      } else if (shuffledImages.length > 0) {
        lastOpeningUrl = shuffledImages[0];
      }

      setOpeningVideos(shuffledVideos);
      setOpeningVideoIndex(0);
      setOpeningImages(shuffledImages);
      setOpeningImageIndex(0);
    };

    void resolveOpening();
    return () => {
      cancelled = true;
    };
  }, [phase]);

  // Gameplay split character background (ilustra/foto):
  // - 2+ monsters: top 2 monsters
  // - 1 monster: that monster + strongest potion or weapon in the room
  // - 0 monsters (only weapons/potions): top 2 items, prioritizing rescued prisoners (6♥–10♥) above weapons
  // - Fallback: randomized bg_01, bg_02... -> CSS fallback
  const roomSignature = room.map((c) => c.id).join(',');

  useEffect(() => {
    if (phase === 'TITLE' || artMode === 'svg') {
      setRoomBackdrop({
        urls: [],
        isMonster: false,
        soloSide: 'left',
        soloMonsterId: null,
        slowFade: false,
      });
      return;
    }

    let cancelled = false;

    const resolveRoomBackdrop = async () => {
      const topMonsters = findTopMonsters(room, 2);
      const backdropCards: ScoundrelCard[] = [...topMonsters];

      if (backdropCards.length === 1) {
        const strongestCompanion = findStrongestPotionOrWeapon(room);
        if (strongestCompanion) {
          backdropCards.push(strongestCompanion);
        }
      } else if (backdropCards.length === 0) {
        backdropCards.push(...findTopItemsPrioritizingRescues(room, 2));
      }

      const cardEntries: { id: string; url: string }[] = [];

      for (const card of backdropCards) {
        const candidates = getCardBackdropCandidates(card, artMode);
        const found = await resolveFirstExistingImage(candidates);
        if (found) {
          cardEntries.push({ id: card.id, url: found });
        }
      }

      if (cancelled) return;

      const useSlowFade = slowSwapPendingRef.current;
      if (!isFleeing) {
        slowSwapPendingRef.current = false;
      }

      if (cardEntries.length > 0) {
        const cardUrls = cardEntries.map((entry) => entry.url);
        const soloId = cardEntries.length === 1 ? cardEntries[0].id : null;
        setRoomBackdrop((prev) => ({
          urls: cardUrls,
          isMonster: true,
          soloMonsterId: soloId,
          soloSide:
            soloId !== null && prev.soloMonsterId === soloId
              ? prev.soloSide
              : Math.random() < 0.5
                ? 'left'
                : 'right',
          slowFade: useSlowFade,
        }));
        return;
      }

      // Fallback to randomized /assets/bg/bg_01, bg_02, ...
      const fallbackPool = await discoverDungeonFallbackBgs();
      if (cancelled) return;

      if (fallbackPool.length > 0) {
        const shuffled = shufflePreferNew(fallbackPool, lastDungeonFallbackUrl);
        lastDungeonFallbackUrl = shuffled[0];
        setRoomBackdrop({
          urls: [shuffled[0]],
          isMonster: false,
          soloSide: 'left',
          soloMonsterId: null,
          slowFade: useSlowFade,
        });
      } else {
        setRoomBackdrop({
          urls: [],
          isMonster: false,
          soloSide: 'left',
          soloMonsterId: null,
          slowFade: useSlowFade,
        });
      }
    };

    void resolveRoomBackdrop();
    return () => {
      cancelled = true;
    };
  }, [phase, artMode, roomSignature, turnNumber, room, isFleeing]);

  // 1. Opening Title Background (prefer video, cascade through remaining videos, then images)
  if (phase === 'TITLE') {
    const activeVideo =
      openingVideoIndex < openingVideos.length ? openingVideos[openingVideoIndex] : null;

    if (activeVideo) {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <video
            key={activeVideo}
            src={activeVideo}
            autoPlay
            loop
            muted
            playsInline
            onError={() => {
              setOpeningVideoIndex((idx) => idx + 1);
            }}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d10]/75 via-[#0b0d10]/60 to-[#0b0d10]/85" />
        </div>
      );
    }

    const activeImage =
      openingImageIndex < openingImages.length ? openingImages[openingImageIndex] : null;

    if (activeImage) {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <img
            key={activeImage}
            src={activeImage}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => {
              setOpeningImageIndex((idx) => idx + 1);
            }}
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d10]/75 via-[#0b0d10]/60 to-[#0b0d10]/85" />
        </div>
      );
    }

    return null;
  }

  // 2. Gameplay Background (2 split cards, 1 solo card on random half, or full-bleed bg_XX)
  if (artMode === 'svg' || roomBackdrop.urls.length === 0) {
    return null;
  }

  const leftCardUrl =
    roomBackdrop.isMonster &&
    (roomBackdrop.urls.length >= 2 || roomBackdrop.soloSide === 'left')
      ? roomBackdrop.urls[0]
      : null;
  const rightCardUrl =
    roomBackdrop.isMonster
      ? roomBackdrop.urls.length >= 2
        ? roomBackdrop.urls[1]
        : roomBackdrop.soloSide === 'right'
          ? roomBackdrop.urls[0]
          : null
      : null;

  const backdropImageOpacity = revealBackground ? 'opacity-92' : 'opacity-42';
  const backdropKey = `${roomBackdrop.isMonster ? 'cards' : 'bg'}|${roomBackdrop.urls.join('|')}|${
    roomBackdrop.urls.length === 1 ? roomBackdrop.soloSide : 'split'
  }`;
  const fadeDurationSec = isFleeing ? 2.2 : roomBackdrop.slowFade ? 1.85 : 0.75;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={backdropKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: isFleeing ? 0.16 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: fadeDurationSec, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {roomBackdrop.isMonster ? (
            <div className="relative grid h-full w-full grid-cols-2">
              <div className="relative h-full w-full overflow-hidden">
                {leftCardUrl && (
                  <>
                    <img
                      src={leftCardUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover object-center transition-opacity duration-500 ${backdropImageOpacity}`}
                    />
                    {!rightCardUrl && (
                      <div className="absolute inset-y-0 right-0 w-36 bg-gradient-to-r from-transparent to-[#0c0e11]" />
                    )}
                  </>
                )}
              </div>
              <div className="relative h-full w-full overflow-hidden">
                {rightCardUrl && (
                  <>
                    <img
                      src={rightCardUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover object-center transition-opacity duration-500 ${backdropImageOpacity}`}
                    />
                    {!leftCardUrl && (
                      <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-l from-transparent to-[#0c0e11]" />
                    )}
                  </>
                )}
              </div>
              {/* Soft center seam vignette so the halves blend atmospherically */}
              <div className="absolute inset-y-0 left-1/2 w-32 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#0d0f12]/80 to-transparent" />
            </div>
          ) : (
            <img
              src={roomBackdrop.urls[0]}
              alt=""
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover object-center transition-opacity duration-500 ${backdropImageOpacity}`}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Measured contrast scrim to preserve WCAG legibility for cards & HUD */}
      <div
        className={`absolute inset-0 bg-gradient-to-b from-[#0c0e11]/78 via-[#0c0e11]/55 to-[#0c0e11]/86 transition-opacity duration-700 ${
          revealBackground ? 'opacity-25' : 'opacity-100'
        }`}
      />
    </div>
  );
}
