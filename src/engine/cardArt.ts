import { CardArtMode, CardTheme, ScoundrelCard, Suit } from './types';

/**
 * Extracts the stem name from a card image path, e.g.:
 * "/assets/cards/svg_n/monster_dragon.svg" -> "monster_dragon"
 */
export function getCardArtStem(imagePath: string): string {
  const filename = imagePath.split('/').pop() ?? imagePath;
  return filename.replace(/\.(svg|png|jpe?g|webp)$/i, '');
}

export function getSuitSuffix(suit: Suit): 'c' | 's' | 'd' | 'h' {
  switch (suit) {
    case 'clubs':
      return 'c';
    case 'spades':
      return 's';
    case 'diamonds':
      return 'd';
    case 'hearts':
      return 'h';
  }
}

export function getSvgFolderForTheme(theme: CardTheme = 'night'): string {
  return theme === 'day' ? '/assets/cards/svg_d' : '/assets/cards/svg_n';
}

export const CARD_RASTER_EXTENSIONS = ['.webp', '.png', '.jpg', '.jpeg'] as const;

/**
 * Returns ordered candidate image URLs for a card in the active art mode and card theme.
 * - 'svg': uses /assets/cards/svg_n/<stem>.{svg,webp} (night) or /assets/cards/svg_d/<stem>.{svg,webp} (day)
 * - 'ilustra': tries ilustra images (.webp/.png/.jpg/.jpeg), then falls back to svg_n / svg_d
 * - 'foto': tries foto images (.webp/.png/.jpg/.jpeg), falls back to ilustra, then svg_n / svg_d
 */
export function getCardArtCandidates(
  imagePath: string,
  mode: CardArtMode,
  options?: { suit?: Suit; isMonster?: boolean; cardValue?: number; theme?: CardTheme }
): string[] {
  const stem = getCardArtStem(imagePath);
  const svgFolder = getSvgFolderForTheme(options?.theme);
  const svgFallbacks = [`${svgFolder}/${stem}.svg`, `${svgFolder}/${stem}.webp`];

  if (mode === 'svg') {
    return svgFallbacks;
  }

  const isSuitedMonster =
    Boolean(options?.isMonster) &&
    Boolean(options?.suit) &&
    (options?.suit === 'clubs' || options?.suit === 'spades');
  const suffix = isSuitedMonster && options?.suit ? getSuitSuffix(options.suit) : null;

  const isValuedPotion =
    options?.suit === 'hearts' &&
    typeof options?.cardValue === 'number' &&
    Number.isFinite(options.cardValue);

  const forFolder = (
    folder: string,
    extensions: readonly string[] = CARD_RASTER_EXTENSIONS
  ): string[] => {
    const expand = (baseName: string) => extensions.map((ext) => `${folder}/${baseName}${ext}`);

    if (suffix) {
      return [...expand(`${stem}_${suffix}`), ...expand(stem)];
    }
    if (isValuedPotion && options?.cardValue !== undefined) {
      const val = options.cardValue;
      const list = [...expand(`potion_${val}`)];
      if (val < 10) {
        list.push(...expand(`potion_0${val}`));
      }
      list.push(...expand(stem));
      return list;
    }
    return expand(stem);
  };

  if (mode === 'foto') {
    return [
      ...forFolder('/assets/cards/foto', CARD_RASTER_EXTENSIONS),
      ...forFolder('/assets/cards/ilustra', CARD_RASTER_EXTENSIONS),
      ...svgFallbacks,
    ];
  }

  return [...forFolder('/assets/cards/ilustra', CARD_RASTER_EXTENSIONS), ...svgFallbacks];
}

/**
 * Returns ONLY raster candidates (no SVG fallback) for expanded room backgrounds
 * in 'ilustra' or 'foto' mode. Supports both suited monsters and valued potion cards (e.g. prisoners 6♥–10♥).
 */
export function getCardBackdropCandidates(
  card: ScoundrelCard,
  mode: CardArtMode = 'ilustra'
): string[] {
  const stem = getCardArtStem(card.imagePath);

  const forFolder = (folder: string, extensions: readonly string[]): string[] => {
    const expand = (baseName: string) => extensions.map((ext) => `${folder}/${baseName}${ext}`);

    if (card.category === 'monster') {
      const suffix = getSuitSuffix(card.suit);
      return [...expand(`${stem}_${suffix}`), ...expand(stem)];
    }

    if (card.suit === 'hearts') {
      const val = card.value;
      const list = [...expand(`potion_${val}`)];
      if (val < 10) {
        list.push(...expand(`potion_0${val}`));
      }
      list.push(...expand(stem));
      return list;
    }

    return expand(stem);
  };

  const ilustraCandidates = forFolder('/assets/cards/ilustra', CARD_RASTER_EXTENSIONS);

  if (mode === 'foto') {
    return [
      ...forFolder('/assets/cards/foto', CARD_RASTER_EXTENSIONS),
      ...ilustraCandidates,
    ];
  }

  return ilustraCandidates;
}

export function getMonsterBackdropCandidates(
  card: ScoundrelCard,
  mode: CardArtMode = 'ilustra'
): string[] {
  return getCardBackdropCandidates(card, mode);
}

/**
 * Picks up to `limit` most important (highest-value) monsters from the room.
 * Ties prefer Spades (♠) after or before Clubs (♣) deterministically:
 * highest value first; on equal value, Clubs (♣) left / Spades (♠) right.
 */
export function findTopMonsters(cards: readonly ScoundrelCard[], limit = 2): ScoundrelCard[] {
  return cards
    .filter((c) => c.category === 'monster')
    .sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      if (a.suit === b.suit) return 0;
      return a.suit === 'spades' ? -1 : 1;
    })
    .slice(0, limit);
}

/**
 * Picks the strongest potion or weapon card from a list of cards (highest value first).
 * On equal value, prefers potions (♥) over weapons (♦).
 */
export function findStrongestPotionOrWeapon(
  cards: readonly ScoundrelCard[]
): ScoundrelCard | null {
  const sorted = cards
    .filter((c) => c.category === 'potion' || c.category === 'weapon')
    .sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      if (a.category === b.category) return 0;
      return a.category === 'potion' ? -1 : 1;
    });
  return sorted[0] ?? null;
}

/**
 * Picks up to `limit` highest-value non-monster items (potions & weapons),
 * prioritizing rescued-prisoner potions (6♥–10♥) above weapons and minor potions (2♥–5♥).
 */
export function findTopItemsPrioritizingRescues(
  cards: readonly ScoundrelCard[],
  limit = 2
): ScoundrelCard[] {
  const isRescue = (c: ScoundrelCard) =>
    c.category === 'potion' && c.suit === 'hearts' && c.value >= 6 && c.value <= 10;

  return cards
    .filter((c) => c.category === 'potion' || c.category === 'weapon')
    .sort((a, b) => {
      const aRescue = isRescue(a) ? 1 : 0;
      const bRescue = isRescue(b) ? 1 : 0;
      if (bRescue !== aRescue) return bRescue - aRescue;
      if (b.value !== a.value) return b.value - a.value;
      if (a.category === b.category) return 0;
      return a.category === 'potion' ? -1 : 1;
    })
    .slice(0, limit);
}

/**
 * Helper to resolve card art candidates directly from a ScoundrelCard instance.
 */
export function getCandidatesForCard(
  card: ScoundrelCard,
  mode: CardArtMode,
  theme: CardTheme = 'night'
): string[] {
  return getCardArtCandidates(card.imagePath, mode, {
    suit: card.suit,
    isMonster: card.category === 'monster',
    cardValue: card.value,
    theme,
  });
}

// Lightweight runtime image existence cache so dynamic backgrounds & fallbacks never flicker
const imageCheckCache = new Map<string, Promise<boolean>>();

export function checkImageExists(url: string): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(false);
  }
  const existing = imageCheckCache.get(url);
  if (existing) return existing;

  const promise = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 0);
    img.onerror = () => resolve(false);
    img.src = url;
  });

  imageCheckCache.set(url, promise);
  return promise;
}

export async function resolveFirstExistingImage(candidates: readonly string[]): Promise<string | null> {
  const hasCardAssets = candidates.some((url) => url.startsWith('/assets/cards/'));
  const cardsIndexMap = hasCardAssets ? await ensureCardsIndexMap() : null;

  for (const url of candidates) {
    if (cardsIndexMap && url.startsWith('/assets/cards/')) {
      const exactUrl = cardsIndexMap.get(decodeCardAssetRelPath(url).toLowerCase());
      if (exactUrl) {
        return exactUrl;
      }
      continue;
    }
    const ok = await checkImageExists(url);
    if (ok) return url;
  }
  return null;
}

const BG_IMAGE_EXTENSIONS = ['.webp', '.jpg', '.jpeg', '.png'] as const;
const BG_VIDEO_EXTENSIONS = ['.mp4', '.webm'] as const;
const OPENING_VIDEO_RE = /^(?:open_bg|bg_open)(?:_\d+)?\.(?:mp4|webm|mov)$/i;
const OPENING_IMAGE_RE = /^(?:open_bg|bg_open)(?:_\d+)?\.(?:jpe?g|png|webp)$/i;
const DUNGEON_BG_IMAGE_RE = /^bg_\d+\.(?:jpe?g|png|webp)$/i;

let cachedBgIndex: Promise<string[] | null> | null = null;
let cachedOpeningMedia: Promise<{ videos: string[]; images: string[] }> | null = null;
let cachedFallbackBgs: Promise<string[]> | null = null;

function encodeBgUrl(relPath: string): string {
  return `/assets/bg/${relPath
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`;
}

/**
 * Fetches /assets/bg/_index.json generated by Vite (dev & build) for zero-404 background discovery.
 */
function fetchBgAutoIndex(): Promise<string[] | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (cachedBgIndex) return cachedBgIndex;

  cachedBgIndex = (async () => {
    try {
      const response = await fetch('/assets/bg/_index.json', { cache: 'no-cache' });
      if (!response.ok) return null;
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) return null;
      const data = (await response.json()) as { files?: unknown };
      if (!Array.isArray(data?.files)) return null;
      return data.files.filter((f): f is string => typeof f === 'string');
    } catch {
      return null;
    }
  })();

  return cachedBgIndex;
}

async function checkVideoExists(url: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const response = await fetch(url, {
      headers: { Range: 'bytes=0-31' },
    });
    if (!response.ok) return false;
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (
      contentType.includes('text/html') ||
      contentType.includes('application/json') ||
      contentType.includes('javascript')
    ) {
      return false;
    }
    return contentType.includes('video') || contentType.includes('octet-stream');
  } catch {
    return false;
  }
}

/**
 * Discovers all available opening screen videos (open_bg.mp4, open_bg_01.mp4, open_bg_02.mp4, ...)
 * and fallback opening images (open_bg_01.jpg, open_bg_02.jpg, bg_open.jpg, ...) in /assets/bg/.
 */
export function discoverOpeningBackgrounds(
  maxSlots = 12
): Promise<{ videos: string[]; images: string[] }> {
  if (cachedOpeningMedia) return cachedOpeningMedia;

  cachedOpeningMedia = (async () => {
    const indexedFiles = await fetchBgAutoIndex();
    if (indexedFiles !== null) {
      const videos: string[] = [];
      const images: string[] = [];
      for (const relPath of indexedFiles) {
        const baseName = relPath.split('/').pop() ?? relPath;
        if (OPENING_VIDEO_RE.test(baseName)) {
          videos.push(encodeBgUrl(relPath));
        } else if (OPENING_IMAGE_RE.test(baseName)) {
          images.push(encodeBgUrl(relPath));
        }
      }
      return { videos, images };
    }

    // Fallback probing when _index.json is unavailable (e.g. static host without Vite plugin)
    const videos: string[] = [];
    for (const ext of BG_VIDEO_EXTENSIONS) {
      const baseUrl = `/assets/bg/open_bg${ext}`;
      if (await checkVideoExists(baseUrl)) {
        videos.push(baseUrl);
      }
    }
    let consecutiveVideoMisses = 0;
    for (let i = 1; i <= maxSlots; i++) {
      const padded = String(i).padStart(2, '0');
      let foundInSlot = false;
      for (const ext of BG_VIDEO_EXTENSIONS) {
        const url = `/assets/bg/open_bg_${padded}${ext}`;
        if (await checkVideoExists(url)) {
          videos.push(url);
          foundInSlot = true;
          break;
        }
      }
      if (foundInSlot) {
        consecutiveVideoMisses = 0;
      } else {
        consecutiveVideoMisses += 1;
        if (consecutiveVideoMisses >= 2 && i >= 2) break;
      }
    }

    const images: string[] = [];
    for (const prefix of ['open_bg', 'bg_open']) {
      const hit = await resolveFirstExistingImage(
        BG_IMAGE_EXTENSIONS.map((ext) => `/assets/bg/${prefix}${ext}`)
      );
      if (hit) images.push(hit);
    }
    let consecutiveImageMisses = 0;
    for (let i = 1; i <= maxSlots; i++) {
      const padded = String(i).padStart(2, '0');
      const candidates = [
        ...BG_IMAGE_EXTENSIONS.map((ext) => `/assets/bg/open_bg_${padded}${ext}`),
        ...BG_IMAGE_EXTENSIONS.map((ext) => `/assets/bg/bg_open_${padded}${ext}`),
      ];
      const hit = await resolveFirstExistingImage(candidates);
      if (hit) {
        images.push(hit);
        consecutiveImageMisses = 0;
      } else {
        consecutiveImageMisses += 1;
        if (consecutiveImageMisses >= 2 && i >= 2) break;
      }
    }

    return { videos, images };
  })();

  return cachedOpeningMedia;
}

/**
 * Discovers numbered dungeon fallback background images in /assets/bg/:
 * bg_01.{jpg,jpeg,png,webp}, bg_02.*, ...
 */
export function discoverDungeonFallbackBgs(maxSlots = 16): Promise<string[]> {
  if (cachedFallbackBgs) return cachedFallbackBgs;

  cachedFallbackBgs = (async () => {
    const indexedFiles = await fetchBgAutoIndex();
    if (indexedFiles !== null) {
      return indexedFiles
        .filter((relPath) => {
          const baseName = relPath.split('/').pop() ?? relPath;
          return DUNGEON_BG_IMAGE_RE.test(baseName);
        })
        .map((relPath) => encodeBgUrl(relPath));
    }

    const found: string[] = [];
    let consecutiveMisses = 0;

    for (let i = 1; i <= maxSlots; i++) {
      const padded = String(i).padStart(2, '0');
      const candidates = BG_IMAGE_EXTENSIONS.map((ext) => `/assets/bg/bg_${padded}${ext}`);
      const hit = await resolveFirstExistingImage(candidates);
      if (hit) {
        found.push(hit);
        consecutiveMisses = 0;
      } else {
        consecutiveMisses += 1;
        if (consecutiveMisses >= 2 && i >= 2) {
          break;
        }
      }
    }

    return found;
  })();

  return cachedFallbackBgs;
}

export type EndgameSlideshowVariant = 'escape' | 'gloat';

const SLIDESHOW_EXT_PRIORITY: Record<string, number> = {
  '.webp': 0,
  '.png': 1,
  '.jpg': 2,
  '.jpeg': 3,
  '.svg': 4,
};

let cachedCardsIndex: Promise<string[] | null> | null = null;
let resolvedCardsIndexMap: Map<string, string> | null = null;
const cachedSlideshowDiscovery = new Map<string, Promise<string[]>>();

function encodeCardAssetUrl(relPath: string): string {
  return `/assets/cards/${relPath
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`;
}

function decodeCardAssetRelPath(url: string): string {
  const raw = url.startsWith('/assets/cards/') ? url.slice('/assets/cards/'.length) : url;
  return raw
    .split('/')
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join('/');
}

/**
 * Fetches /assets/cards/_index.json generated by Vite (dev & build) for zero-404 discovery
 * of card artwork (.webp, .png, .jpg, .jpeg, .svg) and escape / gloat slideshow sequences.
 */
export function fetchCardsAutoIndex(): Promise<string[] | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (cachedCardsIndex) return cachedCardsIndex;

  cachedCardsIndex = (async () => {
    try {
      const response = await fetch('/assets/cards/_index.json', { cache: 'no-cache' });
      if (!response.ok) return null;
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) return null;
      const data = (await response.json()) as { files?: unknown };
      if (!Array.isArray(data?.files)) return null;
      const files = data.files.filter((f): f is string => typeof f === 'string');
      const map = new Map<string, string>();
      for (const relPath of files) {
        map.set(relPath.toLowerCase(), encodeCardAssetUrl(relPath));
      }
      resolvedCardsIndexMap = map;
      return files;
    } catch {
      return null;
    }
  })();

  return cachedCardsIndex;
}

export async function ensureCardsIndexMap(): Promise<Map<string, string> | null> {
  if (resolvedCardsIndexMap !== null) return resolvedCardsIndexMap;
  await fetchCardsAutoIndex();
  return resolvedCardsIndexMap;
}

export function isCardsIndexLoaded(): boolean {
  return resolvedCardsIndexMap !== null;
}

/**
 * When /assets/cards/_index.json has loaded, filters candidate URLs to files that exist
 * on disk (preserving priority order and exact case) so browsers avoid 404 cascades.
 * Falls back to the unfiltered list if the index hasn't loaded or has no match.
 */
export function filterCardArtCandidatesWithIndex(candidates: readonly string[]): string[] {
  if (resolvedCardsIndexMap === null) {
    return [...candidates];
  }
  const matched: string[] = [];
  for (const url of candidates) {
    if (!url.startsWith('/assets/cards/')) {
      matched.push(url);
      continue;
    }
    const exactUrl = resolvedCardsIndexMap.get(decodeCardAssetRelPath(url).toLowerCase());
    if (exactUrl) {
      matched.push(exactUrl);
    }
  }
  return matched.length > 0 ? matched : [...candidates];
}

// Kick off zero-cost index prefetch once in browser environments
if (typeof window !== 'undefined') {
  void fetchCardsAutoIndex();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSlideshowStemPrefixes(
  card: ScoundrelCard,
  variant: EndgameSlideshowVariant
): string[] {
  if (variant === 'escape') {
    if (card.category !== 'potion') return [];
    const val = card.value;
    const prefixes = [`potion_${val}`];
    if (val < 10) {
      prefixes.push(`potion_0${val}`);
    }
    return prefixes;
  }

  if (card.category !== 'monster') return [];
  const stem = getCardArtStem(card.imagePath);
  const suffix = getSuitSuffix(card.suit);
  if (stem === 'monster_succubus' && suffix === 's') {
    return ['monster_incubus_s', 'monster_incubus', 'monster_succubus_s', 'monster_succubus'];
  }
  return [`${stem}_${suffix}`, stem];
}

function getSlideshowFolderOrder(
  mode: CardArtMode,
  theme: CardTheme
): Array<{ folder: string; extensions: readonly string[] }> {
  if (mode === 'svg') {
    return [{ folder: theme === 'day' ? 'svg_d' : 'svg_n', extensions: ['.svg', '.webp'] }];
  }
  if (mode === 'foto') {
    return [
      { folder: 'foto', extensions: CARD_RASTER_EXTENSIONS },
      { folder: 'ilustra', extensions: CARD_RASTER_EXTENSIONS },
    ];
  }
  return [{ folder: 'ilustra', extensions: CARD_RASTER_EXTENSIONS }];
}

function matchIndexedSlideshowFrames(
  indexedFiles: readonly string[],
  folder: string,
  prefix: string,
  variant: EndgameSlideshowVariant
): string[] {
  const folderPrefix = `${folder}/`;
  const frameRe = new RegExp(
    `^${escapeRegExp(prefix)}_${variant}_(\\d+)(\\.(?:png|jpe?g|webp|svg))$`,
    'i'
  );

  const byFrameNum = new Map<number, { relPath: string; extRank: number }>();

  for (const relPath of indexedFiles) {
    if (!relPath.startsWith(folderPrefix)) continue;
    const baseName = relPath.split('/').pop() ?? relPath;
    const match = baseName.match(frameRe);
    if (!match) continue;

    const frameNum = Number.parseInt(match[1], 10);
    if (!Number.isFinite(frameNum)) continue;
    const extRank = SLIDESHOW_EXT_PRIORITY[match[2].toLowerCase()] ?? 99;
    const existing = byFrameNum.get(frameNum);
    if (!existing || extRank < existing.extRank) {
      byFrameNum.set(frameNum, { relPath, extRank });
    }
  }

  return [...byFrameNum.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, entry]) => encodeCardAssetUrl(entry.relPath));
}

/**
 * Discovers ordered Game Over slideshow images for a card:
 * - Rescued prisoner (6♥–10♥): `potion_10_escape_01` .. `potion_10_escape_10` (also `potion_06_escape_01` / `potion_6_escape_01`)
 * - Defeating monster: `monster_wraith_s_gloat_01` .. `monster_wraith_s_gloat_10` (falls back to shared `monster_wraith_gloat_01..`)
 *
 * Uses `/assets/cards/_index.json` when available for instant zero-404 discovery, with a safe
 * probe fallback for static hosting without Vite middleware.
 */
export function discoverEndgameSlideshowFrames(
  card: ScoundrelCard,
  variant: EndgameSlideshowVariant,
  mode: CardArtMode,
  theme: CardTheme = 'night',
  maxFallbackSlots = 10
): Promise<string[]> {
  const cacheKey = `${card.id}|${variant}|${mode}|${theme}`;
  const existing = cachedSlideshowDiscovery.get(cacheKey);
  if (existing) return existing;

  const promise = (async () => {
    const folders = getSlideshowFolderOrder(mode, theme);
    const prefixes = getSlideshowStemPrefixes(card, variant);
    const indexedFiles = await fetchCardsAutoIndex();

    if (indexedFiles !== null) {
      for (const { folder } of folders) {
        for (const prefix of prefixes) {
          const hits = matchIndexedSlideshowFrames(indexedFiles, folder, prefix, variant);
          if (hits.length > 0) {
            return hits;
          }
        }
      }
      return [];
    }

    // Fallback probing when _index.json is unavailable
    for (const { folder, extensions } of folders) {
      for (const prefix of prefixes) {
        const found: string[] = [];
        let consecutiveMisses = 0;

        for (let i = 1; i <= maxFallbackSlots; i++) {
          const padded = String(i).padStart(2, '0');
          const candidates = extensions.map(
            (ext) => `/assets/cards/${folder}/${prefix}_${variant}_${padded}${ext}`
          );
          const hit = await resolveFirstExistingImage(candidates);
          if (hit) {
            found.push(hit);
            consecutiveMisses = 0;
          } else {
            consecutiveMisses += 1;
            if (consecutiveMisses >= 2 && i >= 2) {
              break;
            }
          }
        }

        if (found.length > 0) {
          return found;
        }
      }
    }

    return [];
  })();

  cachedSlideshowDiscovery.set(cacheKey, promise);
  return promise;
}

/**
 * Adaptive Game Over slideshow interval per frame:
 * - Fewer cards -> slower, more contemplative cadence (e.g. 2 cards: ~3.6s, 3 cards: ~2.86s, 4 cards: ~2.4s)
 * - More cards -> brisker cadence (e.g. 6 cards: ~1.9s, 8 cards: ~1.65s, 10 cards: ~1.49s, floor: 950ms)
 * - First full pass (`isFirstPass === true`): ALWAYS guarantees at least 2000ms (2s) per card.
 */
export function computeSlideshowFrameDurationMs(
  frameCount: number,
  isFirstPass: boolean
): number {
  const safeCount = Math.max(1, frameCount);
  const steadyMs = Math.round(
    Math.max(950, Math.min(3600, 800 + 7200 / (safeCount + 0.5)))
  );
  return isFirstPass ? Math.max(2000, steadyMs) : steadyMs;
}

