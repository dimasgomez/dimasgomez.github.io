import { useEffect, useState } from 'react';
import { useCardTheme } from '../context/CardThemeContext';
import {
  ensureCardsIndexMap,
  filterCardArtCandidatesWithIndex,
  getCardArtCandidates,
  isCardsIndexLoaded,
} from '../engine/cardArt';
import { CardArtMode, Suit } from '../engine/types';

interface CardArtworkProps {
  imagePath: string;
  artMode: CardArtMode;
  alt: string;
  suit?: Suit;
  isMonster?: boolean;
  cardValue?: number;
  className?: string;
  fallback?: React.ReactNode;
}

/**
 * Renders a card illustration with automatic mode resolution (svg | ilustra | foto),
 * full .webp/.png/.jpg/.jpeg/.svg support, and theme-aware vector selection (svg_n / svg_d).
 */
export function CardArtwork({
  imagePath,
  artMode,
  alt,
  suit,
  isMonster,
  cardValue,
  className,
  fallback = null,
}: CardArtworkProps) {
  const cardTheme = useCardTheme();
  const [indexLoaded, setIndexLoaded] = useState(() => isCardsIndexLoaded());

  useEffect(() => {
    if (indexLoaded) return;
    let cancelled = false;
    void ensureCardsIndexMap().then((map) => {
      if (!cancelled && map !== null) {
        setIndexLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [indexLoaded]);

  const rawCandidates = getCardArtCandidates(imagePath, artMode, {
    suit,
    isMonster,
    cardValue,
    theme: cardTheme,
  });
  const candidates = indexLoaded
    ? filterCardArtCandidatesWithIndex(rawCandidates)
    : rawCandidates;
  const candidatesKey = candidates.join('|');
  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    setCandidateIdx(0);
  }, [candidatesKey]);

  const activeSrc = candidates[candidateIdx];

  if (!activeSrc) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={className}
    />
  );
}
