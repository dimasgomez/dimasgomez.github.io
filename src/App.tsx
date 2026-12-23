import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { findStrongestMonster } from './audio/cardAudioCatalog';
import { soundEngine } from './audio/soundEngine';
import { AdminSoundTestPage } from './components/AdminSoundTestPage';
import { CardArtwork } from './components/CardArtwork';
import { DynamicBackground } from './components/DynamicBackground';
import { EquipmentZone } from './components/EquipmentZone';
import { FooterCardTracker } from './components/FooterCardTracker';
import { LifeForecastPanel } from './components/LifeForecastPanel';
import {
  AboutModal,
  BestiaryModal,
  EndGameOverlay,
  PotionsWeaponsModal,
  RulesModal,
  SettingsModal,
} from './components/Modals';
import { PlayingCard } from './components/PlayingCard';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { CardThemeContext } from './context/CardThemeContext';
import { getSuitSymbol } from './engine/bestiary';
import {
  BattleNarration,
  buildCardActionNarration,
  buildFleeNarration,
} from './engine/narration';
import { previewCardAction } from './engine/preview';
import {
  canFleeRoom,
  createTitleGameState,
  fleeRoom,
  playCardFromRoom,
  startNewGame,
} from './engine/rules';
import {
  CardArtMode,
  CardTheme,
  CombatMode,
  GameState,
  Language,
} from './engine/types';
import { TRANSLATIONS } from './i18n/translations';

const STORAGE_LANG = 'scoundrel_lang_v1';
const STORAGE_SFX = 'scoundrel_sound_v1';
const STORAGE_MUSIC = 'penumbra_music_v1';
const STORAGE_ART_MODE = 'penumbra_art_mode_v1';
const STORAGE_CARD_THEME = 'penumbra_card_theme_v1';
const STORAGE_FOOTER_CARDS = 'penumbra_footer_cards_v1';
const STORAGE_PERIMETER_RETRACT = 'penumbra_perimeter_retract_v1';
const STORAGE_MOON_RETRACT_BTN = 'penumbra_moon_retract_btn_v1';
const STORAGE_FLEE_BUTTON_RETRACT = 'penumbra_flee_button_retract_v1';
const STORAGE_FINISHED_RUN = 'penumbra_finished_run_v1';
const STORAGE_BEST = 'scoundrel_best_score_v1';

const FLEE_TRANSITION_MS = 3000;
const FLEE_TAIL_MS = 2000;
const FLEE_NARRATION_NEW_ROOM_MS = 3000;
const RETRACT_TIMER_MS = 10000;

function readStoredLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_LANG);
    return val === 'en' ? 'en' : 'pt';
  } catch {
    return 'pt';
  }
}

function readStoredBool(key: string, fallback = true): boolean {
  try {
    const val = localStorage.getItem(key);
    if (val === null) return fallback;
    return val !== 'false';
  } catch {
    return fallback;
  }
}

function readStoredArtMode(): CardArtMode {
  try {
    const val = localStorage.getItem(STORAGE_ART_MODE);
    if (val === 'svg' || val === 'ilustra' || val === 'foto') {
      return val;
    }
    return 'ilustra';
  } catch {
    return 'ilustra';
  }
}

function readStoredCardTheme(): CardTheme {
  try {
    const val = localStorage.getItem(STORAGE_CARD_THEME);
    return val === 'day' ? 'day' : 'night';
  } catch {
    return 'night';
  }
}

function readStoredBestScore(): number | null {
  try {
    const val = localStorage.getItem(STORAGE_BEST);
    if (val === null) return null;
    const num = Number(val);
    return Number.isFinite(num) ? num : null;
  } catch {
    return null;
  }
}

function isAdminPath(): boolean {
  if (typeof window === 'undefined') return false;
  const normalized = window.location.pathname.replace(/\/+$/, '');
  return normalized === '/admin';
}

function renderNarrationText(text: string) {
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

export default function App() {
  const [adminRoute, setAdminRoute] = useState<boolean>(isAdminPath);
  const [lang, setLang] = useState<Language>(readStoredLanguage);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => readStoredBool(STORAGE_SFX, true));
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() =>
    readStoredBool(STORAGE_MUSIC, true)
  );
  const [artMode, setArtMode] = useState<CardArtMode>(readStoredArtMode);
  const [cardTheme, setCardTheme] = useState<CardTheme>(readStoredCardTheme);
  const [showFooterCards, setShowFooterCards] = useState<boolean>(() =>
    readStoredBool(STORAGE_FOOTER_CARDS, true)
  );
  const [perimeterRetractEnabled, setPerimeterRetractEnabled] = useState<boolean>(() =>
    readStoredBool(STORAGE_PERIMETER_RETRACT, false)
  );
  const [showMoonRetractButton, setShowMoonRetractButton] = useState<boolean>(() =>
    readStoredBool(STORAGE_MOON_RETRACT_BTN, false)
  );
  const [fleeButtonRetractEnabled, setFleeButtonRetractEnabled] = useState<boolean>(() =>
    readStoredBool(STORAGE_FLEE_BUTTON_RETRACT, true)
  );
  const [bestScore, setBestScore] = useState<number | null>(readStoredBestScore);
  const [hasFinishedRun, setHasFinishedRun] = useState<boolean>(
    () => readStoredBool(STORAGE_FINISHED_RUN, false) || readStoredBestScore() !== null
  );
  const [justUnlockedArsenal, setJustUnlockedArsenal] = useState(false);

  const [gameState, setGameState] = useState<GameState>(() => createTitleGameState());
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [keyboardSelectedCardId, setKeyboardSelectedCardId] = useState<string | null>(null);
  const [keyboardActionFocus, setKeyboardActionFocus] = useState<
    'flee' | 'barehanded' | null
  >(null);
  const [touchSelectedCardId, setTouchSelectedCardId] = useState<string | null>(null);
  const [combatMode, setCombatMode] = useState<CombatMode>('weapon');
  const [isFleeing, setIsFleeing] = useState(false);
  const [isRetractHovered, setIsRetractHovered] = useState(false);
  const [isFleeRetractHovered, setIsFleeRetractHovered] = useState(false);
  const [isPerimeterRetractHovered, setIsPerimeterRetractHovered] = useState(false);
  const [isRetractTimed, setIsRetractTimed] = useState(false);
  const [retractHoverSuppressed, setRetractHoverSuppressed] = useState(false);
  const [battleNarration, setBattleNarration] = useState<BattleNarration | null>(null);

  const [rulesOpen, setRulesOpen] = useState(false);
  const [bestiaryOpen, setBestiaryOpen] = useState(false);
  const [arsenalOpen, setArsenalOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [victoryNonce, setVictoryNonce] = useState(0);

  const fleeTimerRef = useRef<number | null>(null);
  const fleeNarrationTimerRef = useRef<number | null>(null);
  const retractTimerRef = useRef<number | null>(null);
  const isDebugVictoryRef = useRef(false);
  const roomArenaRef = useRef<HTMLDivElement | null>(null);
  const hudRowRef = useRef<HTMLDivElement | null>(null);
  const hudDockRef = useRef<HTMLDivElement | null>(null);
  const hpZoneRef = useRef<HTMLDivElement | null>(null);
  const actionsZoneRef = useRef<HTMLDivElement | null>(null);
  const [equipmentMaxWidth, setEquipmentMaxWidth] = useState<number | null>(null);
  const lastCardIdRef = useRef<string | null>(null);
  const preMuteRef = useRef<{ sfx: boolean; music: boolean }>({ sfx: true, music: true });

  const t = TRANSLATIONS[lang];

  const handleToggleMuteAll = useCallback(() => {
    if (sfxEnabled || musicEnabled) {
      preMuteRef.current = { sfx: sfxEnabled, music: musicEnabled };
      setSfxEnabled(false);
      setMusicEnabled(false);
    } else {
      const restore = preMuteRef.current;
      setSfxEnabled(restore.sfx || !restore.music ? restore.sfx : true);
      setMusicEnabled(restore.music || !restore.sfx ? restore.music : true);
      if (!restore.sfx && !restore.music) {
        setSfxEnabled(true);
        setMusicEnabled(true);
      }
    }
  }, [sfxEnabled, musicEnabled]);

  const clearFleeNarrationTimer = useCallback(() => {
    if (fleeNarrationTimerRef.current !== null) {
      window.clearTimeout(fleeNarrationTimerRef.current);
      fleeNarrationTimerRef.current = null;
    }
  }, []);

  const cancelPendingFlee = useCallback(() => {
    if (fleeTimerRef.current !== null) {
      window.clearTimeout(fleeTimerRef.current);
      fleeTimerRef.current = null;
    }
    clearFleeNarrationTimer();
    setIsFleeing(false);
  }, [clearFleeNarrationTimer]);

  const cancelRetract = useCallback(() => {
    if (retractTimerRef.current !== null) {
      window.clearTimeout(retractTimerRef.current);
      retractTimerRef.current = null;
    }
    setIsRetractTimed(false);
    setIsRetractHovered(false);
    setIsFleeRetractHovered(false);
    setIsPerimeterRetractHovered(false);
    setRetractHoverSuppressed(false);
  }, []);

  const toggleRetract = useCallback(
    (fromPointerClick = false) => {
      if (isFleeing || gameState.phase === 'TITLE') return;
      if (isRetractTimed) {
        if (retractTimerRef.current !== null) {
          window.clearTimeout(retractTimerRef.current);
          retractTimerRef.current = null;
        }
        setIsRetractTimed(false);
        if (fromPointerClick) {
          setRetractHoverSuppressed(true);
        }
        return;
      }

      if (retractTimerRef.current !== null) {
        window.clearTimeout(retractTimerRef.current);
      }
      setRetractHoverSuppressed(false);
      setIsRetractTimed(true);
      retractTimerRef.current = window.setTimeout(() => {
        retractTimerRef.current = null;
        setIsRetractTimed(false);
      }, RETRACT_TIMER_MS);
    },
    [isFleeing, gameState.phase, isRetractTimed]
  );

  useEffect(() => {
    return () => {
      if (fleeTimerRef.current !== null) {
        window.clearTimeout(fleeTimerRef.current);
      }
      if (fleeNarrationTimerRef.current !== null) {
        window.clearTimeout(fleeNarrationTimerRef.current);
      }
      if (retractTimerRef.current !== null) {
        window.clearTimeout(retractTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onPopState = () => setAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    if (gameState.phase === 'TITLE') return;

    const measureEquipmentBudget = () => {
      const rowEl = hudRowRef.current;
      const dockEl = hudDockRef.current;
      const hpEl = hpZoneRef.current;
      const actionsEl = actionsZoneRef.current;
      if (!rowEl || !dockEl || !hpEl || !actionsEl) return;

      const rowWidth = rowEl.clientWidth;
      const hpWidth = hpEl.offsetWidth;
      const actionsWidth = actionsEl.offsetWidth;
      const dockStyle = window.getComputedStyle(dockEl);
      const padX =
        (parseFloat(dockStyle.paddingLeft) || 0) +
        (parseFloat(dockStyle.paddingRight) || 0);
      const borderX =
        (parseFloat(dockStyle.borderLeftWidth) || 0) +
        (parseFloat(dockStyle.borderRightWidth) || 0);
      const gap = parseFloat(dockStyle.columnGap || dockStyle.gap) || 8;
      // 5 flex items inside dock: [HP] [divider] [Equipment] [divider] [Actions] -> 4 gaps + 2px dividers
      const fixedExtras = padX + borderX + gap * 4 + 2;
      const available = Math.max(
        0,
        Math.floor(rowWidth - hpWidth - actionsWidth - fixedExtras - 2)
      );
      setEquipmentMaxWidth((prev) => (prev === available ? prev : available));
    };

    measureEquipmentBudget();

    const rowEl = hudRowRef.current;
    let observer: ResizeObserver | null = null;
    if (rowEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureEquipmentBudget);
      observer.observe(rowEl);
    }
    window.addEventListener('resize', measureEquipmentBudget);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureEquipmentBudget);
    };
  }, [gameState.phase]);

  useEffect(() => {
    document.title = adminRoute
      ? 'Teste de som — Penumbra'
      : 'Penumbra — Calabouço em Cartas';
  }, [adminRoute]);

  useEffect(() => {
    soundEngine.setSfxEnabled(sfxEnabled);
    try {
      localStorage.setItem(STORAGE_SFX, String(sfxEnabled));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [sfxEnabled]);

  useEffect(() => {
    soundEngine.setMusicEnabled(musicEnabled);
    try {
      localStorage.setItem(STORAGE_MUSIC, String(musicEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [musicEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ART_MODE, artMode);
    } catch {
      // Ignore storage errors
    }
  }, [artMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CARD_THEME, cardTheme);
    } catch {
      // Ignore storage errors
    }
  }, [cardTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FOOTER_CARDS, String(showFooterCards));
    } catch {
      // Ignore storage errors
    }
  }, [showFooterCards]);

  useEffect(() => {
    if (!perimeterRetractEnabled) {
      setIsPerimeterRetractHovered(false);
    }
    try {
      localStorage.setItem(STORAGE_PERIMETER_RETRACT, String(perimeterRetractEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [perimeterRetractEnabled]);

  useEffect(() => {
    if (!showMoonRetractButton) {
      setIsRetractHovered(false);
      setIsRetractTimed(false);
      if (retractTimerRef.current !== null) {
        window.clearTimeout(retractTimerRef.current);
        retractTimerRef.current = null;
      }
    }
    try {
      localStorage.setItem(STORAGE_MOON_RETRACT_BTN, String(showMoonRetractButton));
    } catch {
      // Ignore storage errors
    }
  }, [showMoonRetractButton]);

  useEffect(() => {
    if (!fleeButtonRetractEnabled) {
      setIsFleeRetractHovered(false);
    }
    try {
      localStorage.setItem(STORAGE_FLEE_BUTTON_RETRACT, String(fleeButtonRetractEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [fleeButtonRetractEnabled]);

  useEffect(() => {
    if (adminRoute) {
      soundEngine.setMusicMode('silent');
    } else if (gameState.phase === 'TITLE') {
      soundEngine.setMusicMode('title');
    } else if (gameState.phase === 'PLAYING' || gameState.phase === 'VICTORY') {
      soundEngine.setMusicMode('dungeon');
    } else {
      soundEngine.setMusicMode('silent');
    }
  }, [adminRoute, gameState.phase]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Persist best official score when a real run concludes (skip fake debug victory)
  useEffect(() => {
    if (
      (gameState.phase === 'VICTORY' || gameState.phase === 'DEFEAT') &&
      gameState.score &&
      !isDebugVictoryRef.current
    ) {
      const total = gameState.score.total;
      if (bestScore === null || total > bestScore) {
        setBestScore(total);
        try {
          localStorage.setItem(STORAGE_BEST, String(total));
        } catch {
          // Ignore storage errors
        }
      }
    }
  }, [gameState.phase, gameState.score, bestScore]);

  // Unlock Potions & Weapons menu item whenever a run finishes (Victory or Defeat)
  useEffect(() => {
    if (gameState.phase === 'VICTORY' || gameState.phase === 'DEFEAT') {
      if (!hasFinishedRun) {
        setHasFinishedRun(true);
        setJustUnlockedArsenal(true);
      }
      try {
        localStorage.setItem(STORAGE_FINISHED_RUN, 'true');
      } catch {
        // Ignore storage errors
      }
    }
  }, [gameState.phase, hasFinishedRun]);

  const fleeAllowed = canFleeRoom(gameState) && !isFleeing;

  const retractEligible =
    !isFleeing &&
    gameState.phase !== 'TITLE' &&
    !rulesOpen &&
    !bestiaryOpen &&
    !arsenalOpen &&
    !aboutOpen &&
    !settingsOpen;

  const isManualRetracted =
    retractEligible &&
    showMoonRetractButton &&
    ((isRetractHovered && !retractHoverSuppressed) || isRetractTimed);

  const isFleeButtonActive =
    retractEligible &&
    gameState.phase === 'PLAYING' &&
    (isFleeRetractHovered || keyboardActionFocus === 'flee');

  const isFleeButtonRetracted = fleeButtonRetractEnabled && isFleeButtonActive;

  const isRetracted =
    isManualRetracted ||
    isFleeButtonRetracted ||
    (retractEligible &&
      perimeterRetractEnabled &&
      isPerimeterRetractHovered &&
      !retractHoverSuppressed);

  // Detect pointer at the 4 extreme outer edges/corners of the screen (top banner, left edge,
  // right menu edge, bottom HP/HUD area) when enabled in the hamburger menu (OFF by default).
  useEffect(() => {
    if (
      !perimeterRetractEnabled ||
      isFleeing ||
      gameState.phase === 'TITLE' ||
      rulesOpen ||
      bestiaryOpen ||
      arsenalOpen ||
      aboutOpen ||
      settingsOpen
    ) {
      setIsPerimeterRetractHovered(false);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      if (document.querySelector('[role="menu"]')) {
        setIsPerimeterRetractHovered(false);
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const topBand = Math.max(48, Math.round(vh * 0.095));
      const bottomBand = Math.max(48, Math.round(vh * 0.1));
      const sideBand = Math.max(48, Math.round(vw * 0.075));

      const targetEl = event.target as HTMLElement | null;
      const inOuterChrome = Boolean(targetEl?.closest?.('header, [data-hud-dock]'));

      const nearOuterEdge =
        inOuterChrome ||
        event.clientY <= topBand ||
        event.clientY >= vh - bottomBand ||
        event.clientX <= sideBand ||
        event.clientX >= vw - sideBand;

      let insideRoomCards = false;
      if (nearOuterEdge && gameState.phase === 'PLAYING' && roomArenaRef.current) {
        const rect = roomArenaRef.current.getBoundingClientRect();
        insideRoomCards =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom;
      }

      const shouldRetract = nearOuterEdge && !insideRoomCards;
      setIsPerimeterRetractHovered((prev) => {
        if (prev === shouldRetract) return prev;
        if (shouldRetract) {
          setKeyboardActionFocus(null);
        }
        setRetractHoverSuppressed(false);
        return shouldRetract;
      });
    };

    const handlePointerLeaveWindow = () => {
      setIsPerimeterRetractHovered(false);
      setRetractHoverSuppressed(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeaveWindow);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, [
    perimeterRetractEnabled,
    isFleeing,
    gameState.phase,
    rulesOpen,
    bestiaryOpen,
    arsenalOpen,
    aboutOpen,
    settingsOpen,
  ]);

  const activePreviewCardId =
    isFleeing || isRetracted
      ? null
      : hoveredCardId ?? keyboardSelectedCardId ?? touchSelectedCardId;

  const activePreview = useMemo(() => {
    if (gameState.phase !== 'PLAYING' || !activePreviewCardId) {
      return null;
    }
    const card = gameState.room.find((c) => c.id === activePreviewCardId);
    if (!card) return null;
    return previewCardAction(gameState, card, combatMode);
  }, [gameState, activePreviewCardId, combatMode]);

  const handleStartNewRun = useCallback(() => {
    isDebugVictoryRef.current = false;
    setJustUnlockedArsenal(false);
    cancelPendingFlee();
    cancelRetract();
    soundEngine.clearScheduled();
    setHoveredCardId(null);
    setKeyboardSelectedCardId(null);
    setKeyboardActionFocus(null);
    setTouchSelectedCardId(null);
    lastCardIdRef.current = null;
    setCombatMode('weapon');
    setBattleNarration(null);
    const freshState = startNewGame();
    setGameState(freshState);
    soundEngine.rotateAmbientForNewRun();
    soundEngine.playRoomTraversal(0);
    soundEngine.play('deal', 140);
    soundEngine.playRoomEntrance(freshState.room, 340);
  }, [cancelPendingFlee, cancelRetract]);

  const handleDebugVictory = useCallback(() => {
    isDebugVictoryRef.current = true;
    cancelPendingFlee();
    cancelRetract();
    soundEngine.clearScheduled();
    setHoveredCardId(null);
    setKeyboardSelectedCardId(null);
    setKeyboardActionFocus(null);
    setTouchSelectedCardId(null);
    setBattleNarration(null);
    setVictoryNonce((n) => n + 1);
    setGameState((prev) => ({
      ...prev,
      phase: 'VICTORY',
      dungeon: [],
      room: [],
      roomSlots: [null, null, null, null],
      hp: 1,
      score: {
        total: 1,
        isVictory: true,
        remainingHp: 1,
        potionBonus: 0,
        remainingMonsters: [],
        remainingMonsterSum: 0,
      },
    }));
  }, [cancelPendingFlee, cancelRetract]);

  const handlePlayCard = useCallback(
    (cardId: string) => {
      if (gameState.phase !== 'PLAYING' || isFleeing) return;
      const card = gameState.room.find((c) => c.id === cardId);
      if (!card) return;

      const previousLord = findStrongestMonster(gameState.room);
      const preview = previewCardAction(gameState, card, combatMode);
      const nextState = playCardFromRoom(gameState, cardId, combatMode);

      clearFleeNarrationTimer();
      setBattleNarration(
        buildCardActionNarration(card, {
          combatMode: preview.effectiveMode,
          potionWasted: preview.potionWasted,
        })
      );

      if (card.category === 'weapon') {
        soundEngine.playWeaponCard(card);
      } else if (card.category === 'potion') {
        soundEngine.playPotionCard(card, preview.potionWasted);
      } else {
        soundEngine.playMonsterBattleCard(card, preview.effectiveMode ?? 'barehanded');
      }

      // "Porrada!" lasts strictly for a single card: always snap back to Armed ("weapon")
      setCombatMode('weapon');

      if (nextState.phase === 'VICTORY') {
        soundEngine.play('victory', 320);
      } else if (nextState.phase === 'DEFEAT') {
        soundEngine.play('defeat', 320);
        if (card.category === 'monster') {
          soundEngine.playMonsterEntranceCard(card, 650);
        }
      } else if (nextState.turnNumber > gameState.turnNumber) {
        // Crossing into a new room: rotate ambient sound if elapsed, play traversal, deal, and strongest monster entrance
        soundEngine.rotateAmbientForRoom();
        soundEngine.playRoomTraversal(240);
        soundEngine.play('deal', 360);
        soundEngine.playRoomEntrance(nextState.room, 580);
      } else if (card.category === 'monster' && previousLord?.id === card.id) {
        // Defeated the room's strongest monster: the next "lord of the room" announces itself
        soundEngine.playRoomEntrance(nextState.room, 420);
      }

      cancelRetract();
      setHoveredCardId(null);
      setKeyboardSelectedCardId(null);
      setKeyboardActionFocus(null);
      setTouchSelectedCardId(null);
      setGameState(nextState);
    },
    [gameState, combatMode, isFleeing, cancelRetract, clearFleeNarrationTimer]
  );

  const handleCardHoverStart = useCallback(
    (cardId: string) => {
      if (gameState.phase !== 'PLAYING' || isFleeing) return;
      setKeyboardSelectedCardId(null);
      setKeyboardActionFocus(null);
      lastCardIdRef.current = cardId;
      setHoveredCardId((current) => {
        if (current !== cardId) {
          const card = gameState.room.find((c) => c.id === cardId);
          if (card) {
            soundEngine.playCardHover(card);
          }
        }
        return cardId;
      });
    },
    [gameState.phase, gameState.room, isFleeing]
  );

  const handleCardInteraction = useCallback(
    (cardId: string) => {
      if (isFleeing) return;
      // On coarse pointer (touch devices), first tap selects for HP preview, second tap resolves
      const isTouchPrimary =
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: none) and (pointer: coarse)').matches;

      if (isTouchPrimary && touchSelectedCardId !== cardId) {
        const card = gameState.room.find((c) => c.id === cardId);
        if (card) {
          soundEngine.playCardHover(card);
        }
        setTouchSelectedCardId(cardId);
        return;
      }

      handlePlayCard(cardId);
    },
    [touchSelectedCardId, handlePlayCard, isFleeing, gameState.room]
  );

  const handleFlee = useCallback(() => {
    if (!canFleeRoom(gameState) || isFleeing) return;
    cancelPendingFlee();
    cancelRetract();
    soundEngine.clearScheduled();
    setHoveredCardId(null);
    setKeyboardSelectedCardId(null);
    setKeyboardActionFocus(null);
    setTouchSelectedCardId(null);
    setCombatMode('weapon');
    setIsFleeing(true);
    const fleeNarration = buildFleeNarration(gameState.room);
    setBattleNarration(fleeNarration);

    // Start the ~5s flee audio immediately; room transitions after 3s while the final ~2s trail into the next room
    soundEngine.playFleeSequence();

    const stateSnapshot = gameState;
    fleeTimerRef.current = window.setTimeout(() => {
      fleeTimerRef.current = null;
      const nextState = fleeRoom(stateSnapshot);
      setIsFleeing(false);
      setGameState(nextState);
      soundEngine.rotateAmbientForRoom();
      soundEngine.play('deal', 0);
      // Let the remaining ~2s of the flee sound finish in the new room before the lord announces itself
      soundEngine.playRoomEntrance(nextState.room, FLEE_TAIL_MS);

      // Keep the flee phrase visible for 3 seconds in the new room, then fade it out
      clearFleeNarrationTimer();
      fleeNarrationTimerRef.current = window.setTimeout(() => {
        fleeNarrationTimerRef.current = null;
        setBattleNarration((current) =>
          current?.id === fleeNarration.id ? null : current
        );
      }, FLEE_NARRATION_NEW_ROOM_MS);
    }, FLEE_TRANSITION_MS);
  }, [gameState, isFleeing, cancelPendingFlee, cancelRetract, clearFleeNarrationTimer]);

  // Full 2-row keyboard navigation:
  // ↑/↓ toggles between Room Cards and Action Buttons ((F)ugir ← → Lutar (D)esarmado)
  // ←/→ moves horizontally within the active row · Enter activates selection ·
  // 1–4 direct play · F flee · D/B barehanded · Escape clears modals & selection
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const targetEl = event.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT' ||
          targetEl.isContentEditable)
      ) {
        return;
      }

      if (adminRoute) {
        return;
      }

      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'm'
      ) {
        event.preventDefault();
        handleToggleMuteAll();
        return;
      }

      if (event.key === 'Escape') {
        setRulesOpen(false);
        setBestiaryOpen(false);
        setArsenalOpen(false);
        setAboutOpen(false);
        setSettingsOpen(false);
        cancelRetract();
        setTouchSelectedCardId(null);
        setKeyboardSelectedCardId(null);
        setKeyboardActionFocus(null);
        return;
      }
      if (rulesOpen || bestiaryOpen || arsenalOpen || aboutOpen || settingsOpen || isFleeing) {
        return;
      }

      // Title screen: <Enter> enters the dungeon
      if (gameState.phase === 'TITLE') {
        if (event.key === 'Enter' && !event.repeat) {
          const activeEl = document.activeElement as HTMLElement | null;
          if (activeEl instanceof HTMLButtonElement && Boolean(activeEl.closest('header'))) {
            return;
          }
          event.preventDefault();
          handleStartNewRun();
        }
        return;
      }

      // Game Over / Victory: <R> toggles Retract, <Enter> or <Space> starts a new run immediately
      if (gameState.phase === 'DEFEAT' || gameState.phase === 'VICTORY') {
        if (
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          event.key.toLowerCase() === 'r'
        ) {
          event.preventDefault();
          toggleRetract(false);
          return;
        }
        if (
          (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') &&
          !event.repeat
        ) {
          const activeEl = document.activeElement as HTMLElement | null;
          if (activeEl instanceof HTMLButtonElement && Boolean(activeEl.closest('header'))) {
            return;
          }
          event.preventDefault();
          handleStartNewRun();
        }
        return;
      }

      if (gameState.phase !== 'PLAYING') {
        return;
      }

      // Numpad one-hand cluster (checked via event.code so it works regardless of NumLock state):
      // Numpad1–4 -> room slots 1–4 · Numpad0 -> toggle Barehanded · NumpadEnter -> Flee
      if (
        event.code === 'Numpad1' ||
        event.code === 'Numpad2' ||
        event.code === 'Numpad3' ||
        event.code === 'Numpad4'
      ) {
        const idx = Number(event.code.slice(-1)) - 1;
        const target = gameState.roomSlots[idx];
        event.preventDefault();
        if (target) {
          handlePlayCard(target.id);
        }
        return;
      }

      if (event.code === 'Numpad0') {
        event.preventDefault();
        setCombatMode((prev) => (prev === 'weapon' ? 'barehanded' : 'weapon'));
        return;
      }

      if (event.code === 'NumpadEnter') {
        event.preventDefault();
        if (canFleeRoom(gameState)) {
          handleFlee();
        }
        return;
      }

      // ↑ / ↓ switches between Room Cards row and Bottom Actions row ((F)ugir ← → Lutar (D)esarmado)
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        if (
          document.activeElement instanceof HTMLElement &&
          document.activeElement !== document.body
        ) {
          document.activeElement.blur();
        }

        if (keyboardActionFocus !== null) {
          // Move from Actions row back to Cards row
          setKeyboardActionFocus(null);
          if (gameState.room.length > 0) {
            const remembered = lastCardIdRef.current
              ? gameState.room.find((c) => c.id === lastCardIdRef.current)
              : undefined;
            const targetCard = remembered ?? gameState.room[0];
            setHoveredCardId(null);
            setTouchSelectedCardId(null);
            setKeyboardSelectedCardId(targetCard.id);
            lastCardIdRef.current = targetCard.id;
            soundEngine.playCardHover(targetCard);
          }
        } else {
          // Move from Cards row (or idle) to Actions row
          const currentCardId = keyboardSelectedCardId ?? hoveredCardId;
          if (currentCardId) {
            lastCardIdRef.current = currentCardId;
          }
          setHoveredCardId(null);
          setTouchSelectedCardId(null);
          setKeyboardSelectedCardId(null);
          const initialAction: 'flee' | 'barehanded' = canFleeRoom(gameState)
            ? 'flee'
            : gameState.equippedWeapon
              ? 'barehanded'
              : 'flee';
          setKeyboardActionFocus(initialAction);
        }
        return;
      }

      // ← / → navigates within the active row:
      // - Actions row: (F)ugir ← → Lutar (D)esarmado
      // - Cards row: moves across room cards
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (
          document.activeElement instanceof HTMLElement &&
          document.activeElement !== document.body
        ) {
          document.activeElement.blur();
        }

        if (keyboardActionFocus !== null) {
          setKeyboardActionFocus((prev) => (prev === 'flee' ? 'barehanded' : 'flee'));
          return;
        }

        if (gameState.room.length === 0) return;
        const isForward = event.key === 'ArrowRight';
        const currentId = keyboardSelectedCardId ?? hoveredCardId;
        const currentIdx = currentId
          ? gameState.room.findIndex((c) => c.id === currentId)
          : -1;
        const nextIdx =
          currentIdx === -1
            ? isForward
              ? 0
              : gameState.room.length - 1
            : isForward
              ? (currentIdx + 1) % gameState.room.length
              : (currentIdx - 1 + gameState.room.length) % gameState.room.length;
        const nextCard = gameState.room[nextIdx];
        if (nextCard) {
          setHoveredCardId(null);
          setTouchSelectedCardId(null);
          setKeyboardSelectedCardId(nextCard.id);
          lastCardIdRef.current = nextCard.id;
          soundEngine.playCardHover(nextCard);
        }
        return;
      }

      if (event.key === 'Enter') {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl instanceof HTMLButtonElement && Boolean(activeEl.closest('header'))) {
          return;
        }

        if (keyboardActionFocus === 'flee') {
          event.preventDefault();
          if (canFleeRoom(gameState)) {
            handleFlee();
          }
          return;
        }
        if (keyboardActionFocus === 'barehanded') {
          event.preventDefault();
          setCombatMode((prev) => (prev === 'weapon' ? 'barehanded' : 'weapon'));
          return;
        }

        const isHudButton =
          activeEl instanceof HTMLButtonElement && Boolean(activeEl.closest('[data-hud-dock]'));
        if (isHudButton) {
          return;
        }
        const selectedId = keyboardSelectedCardId ?? hoveredCardId ?? touchSelectedCardId;
        if (selectedId && gameState.room.some((c) => c.id === selectedId)) {
          event.preventDefault();
          handlePlayCard(selectedId);
        }
        return;
      }

      const key = event.key.toLowerCase();
      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        key === 'r' &&
        showMoonRetractButton
      ) {
        event.preventDefault();
        toggleRetract(false);
        return;
      }
      if (key === 'b' || key === 'd' || key === '0') {
        event.preventDefault();
        setCombatMode((prev) => (prev === 'weapon' ? 'barehanded' : 'weapon'));
        return;
      }
      if (key === 'f' && canFleeRoom(gameState)) {
        event.preventDefault();
        handleFlee();
        return;
      }
      if (['1', '2', '3', '4'].includes(key)) {
        const idx = Number(key) - 1;
        const target = gameState.roomSlots[idx];
        if (target) {
          event.preventDefault();
          handlePlayCard(target.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    adminRoute,
    rulesOpen,
    bestiaryOpen,
    arsenalOpen,
    aboutOpen,
    settingsOpen,
    gameState,
    isFleeing,
    keyboardSelectedCardId,
    keyboardActionFocus,
    hoveredCardId,
    touchSelectedCardId,
    handleFlee,
    handlePlayCard,
    handleStartNewRun,
    handleToggleMuteAll,
    cancelRetract,
    toggleRetract,
    showMoonRetractButton,
  ]);

  const lastDiscarded =
    gameState.discard.length > 0
      ? gameState.discard[gameState.discard.length - 1]
      : null;

  if (adminRoute) {
    return (
      <AdminSoundTestPage
        onBackToGame={() => {
          window.history.pushState({}, '', '/');
          setAdminRoute(false);
        }}
      />
    );
  }

  const isThreateningUnarmedMonster =
    !isFleeing &&
    gameState.phase === 'PLAYING' &&
    activePreview?.card.category === 'monster' &&
    !activePreview.canUseWeapon;

  const isBarehandedHighlighted =
    combatMode === 'barehanded' || isThreateningUnarmedMonster;

  return (
    <CardThemeContext.Provider value={cardTheme}>
      <div
        data-card-theme={cardTheme}
        className="dungeon-table-bg relative flex min-h-screen flex-col text-[#ebe3d2]"
      >
      <DynamicBackground
        phase={gameState.phase}
        artMode={artMode}
        room={gameState.room}
        turnNumber={gameState.turnNumber}
        revealBackground={isRetracted}
        isFleeing={isFleeing}
      />

      <TopBar
        t={t}
        lang={lang}
        phase={gameState.phase}
        sfxEnabled={sfxEnabled}
        musicEnabled={musicEnabled}
        artMode={artMode}
        cardTheme={cardTheme}
        showMoonRetractButton={showMoonRetractButton}
        turnNumber={gameState.turnNumber}
        dungeonCount={gameState.dungeon.length}
        isFleeing={isFleeing}
        onToggleLang={() => setLang((prev) => (prev === 'pt' ? 'en' : 'pt'))}
        onToggleSfx={() => setSfxEnabled((prev) => !prev)}
        onToggleMusic={() => setMusicEnabled((prev) => !prev)}
        onToggleMuteAll={handleToggleMuteAll}
        onChangeArtMode={setArtMode}
        onChangeCardTheme={setCardTheme}
        onOpenRules={() => setRulesOpen(true)}
        onOpenBestiary={() => setBestiaryOpen(true)}
        arsenalUnlocked={hasFinishedRun}
        onOpenArsenal={() => setArsenalOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onPrimaryAction={handleStartNewRun}
        onDebugVictory={handleDebugVictory}
        onGoTitle={() => {
          isDebugVictoryRef.current = false;
          setJustUnlockedArsenal(false);
          cancelPendingFlee();
          cancelRetract();
          soundEngine.clearScheduled();
          setHoveredCardId(null);
          setKeyboardSelectedCardId(null);
          setKeyboardActionFocus(null);
          setTouchSelectedCardId(null);
          lastCardIdRef.current = null;
          setCombatMode('weapon');
          setBattleNarration(null);
          setGameState(createTitleGameState());
        }}
        isRetracted={isRetracted}
        isRetractDisabled={isFleeing}
        onToggleRetract={toggleRetract}
        onRetractHoverStart={() => {
          setKeyboardActionFocus(null);
          setRetractHoverSuppressed(false);
          setIsRetractHovered(true);
        }}
        onRetractHoverEnd={() => {
          setIsRetractHovered(false);
          setIsPerimeterRetractHovered(false);
          setRetractHoverSuppressed(false);
        }}
      />

      {/* Centered top mini-watermark shown when hovering/focusing (F)ugir */}
      {gameState.phase === 'PLAYING' && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-x-0 top-11 z-40 flex flex-col items-center text-center transition-opacity duration-500 sm:top-2.5 ${
            isFleeButtonActive ? 'opacity-90' : 'opacity-0'
          }`}
        >
          <span className="font-display text-sm font-bold tracking-[0.14em] text-[#e0bd72] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:text-base">
            Penumbra
          </span>
          <span className="text-[10px] leading-tight tracking-wide text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] sm:text-[11px]">
            Dimas Gomez, dez.2026
          </span>
        </div>
      )}

      {gameState.phase === 'TITLE' ? (
        <div className="relative z-10 flex flex-1 flex-col">
          <TitleScreen
            t={t}
            lang={lang}
            artMode={artMode}
            bestScore={bestScore}
            onStart={handleStartNewRun}
          />
        </div>
      ) : (
        <main className="relative z-10 mx-auto flex w-full max-w-[1720px] flex-1 flex-col justify-between gap-4 px-3 py-3 sm:px-5 lg:py-4 2xl:px-6">
          {/* UPPER TABLE: [Subtle Dungeon Pile] — [Room 4 Cards] — [Subtle Discard Pile] */}
          <div className="my-auto grid grid-cols-1 items-center gap-4 lg:grid-cols-[76px_1fr_76px] xl:grid-cols-[88px_1fr_88px] 2xl:grid-cols-[112px_1fr_112px] 2xl:gap-6">
            {/* Left subtle mini Dungeon pile (desktop) */}
            <aside
              aria-label={`${t.dungeon}: ${gameState.dungeon.length}`}
              title={`${t.dungeon}: ${gameState.dungeon.length} ${t.cardsLeft}`}
              className={`hidden flex-col items-center transition-opacity duration-500 lg:flex ${
                isRetracted
                  ? 'pointer-events-none opacity-[0.06]'
                  : 'opacity-60 hover:opacity-90'
              }`}
            >
              <div className="relative h-[94px] w-[66px] 2xl:h-[124px] 2xl:w-[86px]">
                {gameState.dungeon.length > 0 ? (
                  <>
                    {gameState.dungeon.length > 10 && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 translate-x-1 translate-y-1 rounded-[4px] border border-[#c89b3c]/25 bg-[#121417]"
                      />
                    )}
                    <CardArtwork
                      imagePath="/assets/cards/svg_n/card_back.svg"
                      artMode={artMode}
                      alt={t.dungeon}
                      className="relative z-10 h-full w-full rounded-[4px] object-cover shadow-md"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-[4px] border border-dashed border-[#eae2d0]/18 text-[10px] text-[#7a7062]">
                    0
                  </div>
                )}
              </div>
              <span className="font-mono-num mt-1.5 text-[10px] tracking-wider text-[#b7ad9a] 2xl:text-xs">
                {gameState.dungeon.length}
              </span>
            </aside>

            {/* Center Arena: The Room (4 fixed slots so remaining cards never shift) */}
            <section className="flex min-w-0 flex-col items-center">
              <div ref={roomArenaRef} className="room-card-arena relative">
                <div
                  className={`grid w-full grid-cols-2 gap-3 transition-all duration-500 sm:grid-cols-4 sm:gap-4 2xl:gap-6 ${
                    isRetracted
                      ? 'pointer-events-none scale-[0.97] opacity-[0.06]'
                      : isFleeing
                        ? 'pointer-events-none scale-[0.97] opacity-0'
                        : 'opacity-100'
                  }`}
                >
                  {gameState.roomSlots.map((card, slotIdx) => {
                    const isSelected = card !== null && activePreviewCardId === card.id;
                    return (
                      <div
                        key={`room-slot-${slotIdx}`}
                        className={`@container relative aspect-[5/7.2] min-h-[215px] w-full sm:min-h-[260px] ${
                          isSelected ? 'z-10' : ''
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          {card ? (
                            <PlayingCard
                              key={card.id}
                              card={card}
                              lang={lang}
                              t={t}
                              artMode={artMode}
                              index={slotIdx}
                              isSelected={isSelected}
                              preview={isSelected ? activePreview : null}
                              interactive={gameState.phase === 'PLAYING' && !isFleeing && !isRetracted}
                              onHoverStart={() => handleCardHoverStart(card.id)}
                              onHoverEnd={() =>
                                setHoveredCardId((current) =>
                                  current === card.id ? null : current
                                )
                              }
                              onClick={() => handleCardInteraction(card.id)}
                            />
                          ) : (
                            <div
                              key={`empty-slot-${slotIdx}`}
                              aria-hidden="true"
                              className="h-full w-full rounded-[6px] border border-dashed border-[#eae2d0]/8 bg-[#0e1013]/20"
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile 2-tap explicit confirmation bar when a card is inspected */}
              {touchSelectedCardId && activePreview && !isFleeing && !isRetracted && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex w-full max-w-[840px] items-center justify-between gap-3 rounded-[4px] border border-[#c89b3c]/50 bg-[#1a1d22] px-3.5 py-2.5 sm:hidden"
                >
                  <span className="truncate text-xs text-[#e7decb]">
                    {activePreview.card.name[lang]} · HP {activePreview.currentHp} →{' '}
                    {activePreview.nextHp}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePlayCard(touchSelectedCardId)}
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#c89b3c] px-3.5 py-2 text-xs font-semibold text-[#13110e] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.confirmAction}</span>
                  </button>
                </motion.div>
              )}
            </section>

            {/* Right subtle mini Discard pile (desktop) */}
            <aside
              aria-label={`${t.discard}: ${gameState.discard.length}`}
              title={
                lastDiscarded
                  ? `${t.discard} (${gameState.discard.length}): ${lastDiscarded.rankLabel}${getSuitSymbol(lastDiscarded.suit)} ${lastDiscarded.name[lang]}`
                  : `${t.discard}: 0`
              }
              className={`hidden flex-col items-center transition-opacity duration-500 lg:flex ${
                isRetracted
                  ? 'pointer-events-none opacity-[0.06]'
                  : 'opacity-50 hover:opacity-80'
              }`}
            >
              <div className="relative h-[94px] w-[66px] 2xl:h-[124px] 2xl:w-[86px]">
                {gameState.discard.length > 0 ? (
                  <CardArtwork
                    imagePath="/assets/cards/svg_n/card_back.svg"
                    artMode={artMode}
                    alt={t.discard}
                    className="h-full w-full rounded-[4px] object-cover grayscale-[40%] shadow-sm"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-[4px] border border-dashed border-[#eae2d0]/14 text-[10px] text-[#6f6659]">
                    0
                  </div>
                )}
              </div>
              <span className="font-mono-num mt-1.5 text-[10px] tracking-wider text-[#9b9180] 2xl:text-xs">
                {gameState.discard.length}
              </span>
            </aside>
          </div>

          {/* MID-TABLE NARRATION: live action / combat / rescue / flee phrase between the cards and the personal base */}
          <div
            aria-live="polite"
            className={`mx-auto flex min-h-[38px] w-full max-w-[840px] items-center justify-center px-2 text-center transition-opacity duration-500 sm:min-h-[42px] 2xl:max-w-[1120px] ${
              isRetracted ? 'opacity-15' : 'opacity-100'
            }`}
          >
            <AnimatePresence mode="wait">
              {battleNarration && (
                <motion.p
                  key={battleNarration.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-[5px] border border-[#eae2d0]/12 bg-[#0d0f13]/68 px-4 py-1.5 text-sm leading-snug text-[#ece3d1] shadow-sm backdrop-blur-xs sm:text-[15px] 2xl:px-5 2xl:py-2 2xl:text-base"
                >
                  {renderNarrationText(battleNarration.text[lang])}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* LOWER TABLE: Adaptive single-row dock — [♥️HP] | [Weapon + Dynamic Slain History] | [🏃🏼‍♂️ / 👊🏼] */}
          <div ref={hudRowRef} className="flex w-full justify-center">
            <div
              ref={hudDockRef}
              data-hud-dock
              className={`flex w-fit max-w-full flex-nowrap items-stretch gap-1.5 rounded-[6px] border border-[#eae2d0]/12 bg-[#16191d]/92 p-1.5 backdrop-blur-xs transition-opacity duration-500 sm:gap-3 sm:p-2.5 2xl:gap-3.5 2xl:p-3 ${
                isManualRetracted ? 'opacity-45' : 'opacity-100'
              }`}
            >
              {/* 1. Compact HP + Live Forecast Panel */}
              <div ref={hpZoneRef} className="flex shrink-0">
                <LifeForecastPanel
                  hp={gameState.hp}
                  maxHp={gameState.maxHp}
                  potionUsedThisTurn={gameState.potionUsedThisTurn}
                  preview={activePreview}
                  lang={lang}
                  t={t}
                />
              </div>

              <div aria-hidden="true" className="w-px shrink-0 bg-[#eae2d0]/10" />

              {/* 2. Equipped Weapon + Adaptive Slain Monster History */}
              <EquipmentZone
                equippedWeapon={gameState.equippedWeapon}
                slainStack={gameState.slainStack}
                artMode={artMode}
                lang={lang}
                t={t}
                maxWidth={equipmentMaxWidth}
              />

              <div aria-hidden="true" className="w-px shrink-0 bg-[#eae2d0]/10" />

              {/* 3. Vertically stacked action buttons: (F)ugir (🏃🏼‍♂️) above Lutar (D)esarmado (👊🏼) */}
              <div ref={actionsZoneRef} className="flex shrink-0 flex-col justify-between gap-1.5">
                <button
                  type="button"
                  aria-disabled={!fleeAllowed}
                  onClick={() => {
                    if (fleeAllowed) {
                      handleFlee();
                    }
                  }}
                  onMouseEnter={() => {
                    setKeyboardActionFocus(null);
                    if (!isFleeing) {
                      setIsFleeRetractHovered(true);
                    }
                  }}
                  onMouseLeave={() => setIsFleeRetractHovered(false)}
                  title={
                    fleeAllowed
                      ? t.fleeActionAlt
                      : gameState.dungeon.length === 0
                        ? t.fleeBlockedEmpty
                        : gameState.cardsResolvedThisTurn > 0
                          ? t.fleeBlockedMidTurn
                          : t.fleeBlockedConsecutive
                  }
                  aria-label={t.fleeActionAlt}
                  aria-keyshortcuts="f NumpadEnter"
                  className={`flex h-[38px] w-[38px] items-center justify-center rounded-[5px] border transition-all sm:h-[46px] sm:w-[48px] 2xl:h-[52px] 2xl:w-[54px] ${
                    isFleeing
                      ? 'border-[#c89b3c]/70 bg-[#262118] opacity-90 cursor-wait'
                      : fleeAllowed
                        ? 'border-[#eae2d0]/28 bg-[#1d2127] hover:border-[#c89b3c] hover:bg-[#252a32] cursor-pointer'
                        : 'border-[#eae2d0]/12 bg-[#121417]/75 opacity-55 hover:border-[#c89b3c]/45 hover:opacity-85 cursor-not-allowed'
                  } ${
                    keyboardActionFocus === 'flee'
                      ? 'ring-2 ring-[#e0bd72] border-[#e0bd72] opacity-100'
                      : ''
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none sm:text-xl 2xl:text-2xl">
                    {fleeAllowed || isFleeing ? '🏃🏼‍♂️' : '🚶🏼‍♂️'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isFleeing}
                  aria-pressed={isBarehandedHighlighted}
                  onClick={() =>
                    setCombatMode((prev) => (prev === 'weapon' ? 'barehanded' : 'weapon'))
                  }
                  onMouseEnter={() => setKeyboardActionFocus(null)}
                  title={t.barehandedActionAlt}
                  aria-label={t.barehandedActionAlt}
                  aria-keyshortcuts="d b 0 Numpad0"
                  className={`flex h-[38px] w-[38px] items-center justify-center rounded-[5px] border transition-all sm:h-[46px] sm:w-[48px] 2xl:h-[52px] 2xl:w-[54px] ${
                    isBarehandedHighlighted
                      ? `border-[#dc2626]/85 bg-[#7f1d1d]/90 opacity-100 shadow-inner ring-1 ring-[#ef4444]/50 ${
                          isFleeing
                            ? 'cursor-not-allowed'
                            : 'hover:bg-[#991b1b] cursor-pointer'
                        }`
                      : isFleeing
                        ? 'border-white/20 bg-[#14171b] opacity-40 cursor-not-allowed'
                        : 'border-white/35 bg-[#1d2127] opacity-90 hover:border-[#dc2626]/75 hover:bg-[#2a1c1e] hover:opacity-100 cursor-pointer'
                  } ${
                    keyboardActionFocus === 'barehanded'
                      ? 'ring-2 ring-[#e0bd72] border-[#e0bd72] opacity-100'
                      : ''
                  }`}
                >
                  <span aria-hidden="true" className="text-base leading-none sm:text-xl 2xl:text-2xl">
                    👊🏼
                  </span>
                </button>
              </div>
            </div>
          </div>

          {showFooterCards && (
            <div
              className={`transition-opacity duration-500 ${
                isRetracted ? 'opacity-15' : 'opacity-100'
              }`}
            >
              <FooterCardTracker state={gameState} lang={lang} />
            </div>
          )}
        </main>
      )}

      <RulesModal open={rulesOpen} t={t} onClose={() => setRulesOpen(false)} />
      <BestiaryModal
        open={bestiaryOpen}
        lang={lang}
        artMode={artMode}
        t={t}
        onClose={() => setBestiaryOpen(false)}
      />
      <PotionsWeaponsModal
        open={arsenalOpen}
        lang={lang}
        artMode={artMode}
        t={t}
        onClose={() => setArsenalOpen(false)}
      />
      <AboutModal open={aboutOpen} t={t} onClose={() => setAboutOpen(false)} />
      <SettingsModal
        open={settingsOpen}
        t={t}
        fleeButtonRetractEnabled={fleeButtonRetractEnabled}
        showMoonRetractButton={showMoonRetractButton}
        perimeterRetractEnabled={perimeterRetractEnabled}
        showFooterCards={showFooterCards}
        onToggleFleeButtonRetract={() => setFleeButtonRetractEnabled((prev) => !prev)}
        onToggleMoonRetractButton={() => setShowMoonRetractButton((prev) => !prev)}
        onTogglePerimeterRetract={() => setPerimeterRetractEnabled((prev) => !prev)}
        onToggleFooterCards={() => setShowFooterCards((prev) => !prev)}
        onClose={() => setSettingsOpen(false)}
      />
        <EndGameOverlay
          state={gameState}
          lang={lang}
          artMode={artMode}
          t={t}
          bestScore={bestScore}
          isRetracted={isRetracted}
          victoryNonce={victoryNonce}
          justUnlockedArsenal={justUnlockedArsenal}
          onOpenArsenal={() => setArsenalOpen(true)}
          onPlayAgain={handleStartNewRun}
        />
      </div>
    </CardThemeContext.Provider>
  );
}
