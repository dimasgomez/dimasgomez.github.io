import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useCardTheme } from '../context/CardThemeContext';
import {
  EndgameSlideshowVariant,
  computeSlideshowFrameDurationMs,
  discoverEndgameSlideshowFrames,
} from '../engine/cardArt';
import { CardArtMode, ScoundrelCard } from '../engine/types';
import { CardArtwork } from './CardArtwork';

interface EndGameBackdropArtProps {
  card: ScoundrelCard;
  variant: EndgameSlideshowVariant;
  artMode: CardArtMode;
  alt: string;
  isSvgMode: boolean;
  isRetracted?: boolean;
  baseClassName: string;
  slideClassName: string;
}

/**
 * Renders a Game Over backdrop figure with automatic Escape / Gloat slideshow support.
 * - Discovers local `*_escape_01..10` (for rescued prisoners 6♥–10♥) or `*_gloat_01..10`
 *   (for defeating monsters).
 * - If special frames exist, plays a smooth crossfading slideshow whose speed adapts
 *   to frame count (faster with more frames, slower with fewer) while guaranteeing at
 *   least 2 seconds per card on the entire first pass.
 * - Falls back seamlessly to the card's regular artwork if no escape/gloat images exist.
 */
export function EndGameBackdropArt({
  card,
  variant,
  artMode,
  alt,
  isSvgMode,
  isRetracted = false,
  baseClassName,
  slideClassName,
}: EndGameBackdropArtProps) {
  const cardTheme = useCardTheme();
  const [frames, setFrames] = useState<string[]>([]);
  const [slideState, setSlideState] = useState<{ index: number; pass: number }>({
    index: 0,
    pass: 0,
  });

  useEffect(() => {
    let cancelled = false;
    setFrames([]);
    setSlideState({ index: 0, pass: 0 });

    void discoverEndgameSlideshowFrames(card, variant, artMode, cardTheme).then((discovered) => {
      if (cancelled || discovered.length === 0) return;

      // Preload all discovered frames so transitions never flicker
      if (typeof Image !== 'undefined') {
        for (const url of discovered) {
          const preload = new Image();
          preload.src = url;
        }
      }

      setFrames(discovered);
      setSlideState({ index: 0, pass: 0 });
    });

    return () => {
      cancelled = true;
    };
  }, [card, variant, artMode, cardTheme]);

  useEffect(() => {
    if (frames.length <= 1) return;

    const durationMs = computeSlideshowFrameDurationMs(frames.length, slideState.pass === 0);
    const timer = window.setTimeout(() => {
      setSlideState((prev) => {
        const nextIndex = (prev.index + 1) % frames.length;
        return {
          index: nextIndex,
          pass: nextIndex === 0 ? prev.pass + 1 : prev.pass,
        };
      });
    }, durationMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [frames.length, slideState.index, slideState.pass]);

  if (frames.length === 0) {
    return (
      <CardArtwork
        imagePath={card.imagePath}
        artMode={artMode}
        suit={card.suit}
        isMonster={card.category === 'monster'}
        cardValue={card.value}
        alt={alt}
        className={baseClassName}
      />
    );
  }

  const activeUrl = frames[slideState.index % frames.length] ?? frames[0];

  const targetOpacity = isSvgMode
    ? isRetracted
      ? 0.85
      : 0.5
    : isRetracted
      ? 0.96
      : 0.82;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence initial={false} mode="sync">
        <motion.img
          key={activeUrl}
          src={activeUrl}
          alt={alt}
          draggable={false}
          initial={{ opacity: 0, scale: isSvgMode ? 0.98 : 1.03 }}
          animate={{ opacity: targetOpacity, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className={slideClassName}
        />
      </AnimatePresence>
    </div>
  );
}
