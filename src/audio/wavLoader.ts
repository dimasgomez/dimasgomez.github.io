/**
 * Local audio loader and cache (.wav, .mp3, .ogg, .flac).
 * Reads /assets/audio/manifest.json (JSONC with // comments & trailing commas supported).
 * Accepts any real audio binary format (including MP3/FLAC/OGG/RF64 renamed to .wav)
 * while cleanly rejecting Vite's HTML SPA fallback responses.
 * Also discovers dynamic pools (ost_XX, room_XX, amb_XX, opening) for music & ambient loops.
 */

import { expandAudioExtensions } from './cardAudioCatalog';

interface AudioManifest {
  probeAll?: boolean;
  files?: string[];
}

export type LoadedAudioAsset =
  | { kind: 'buffer'; buffer: AudioBuffer; url: string }
  | { kind: 'element'; url: string };

const BASE_URL = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '');
const MANIFEST_URL = `${BASE_URL}/assets/audio/manifest.json`;
const AUTO_INDEX_URL = `${BASE_URL}/assets/audio/_index.json`;

export function normalizeAudioPath(filePath: string): string {
  const trimmed = filePath.trim();
  if (trimmed.startsWith('/')) {
    return `${BASE_URL}${trimmed}`;
  }
  return `${BASE_URL}/assets/audio/${trimmed}`;
}

function stripJsonCommentsAndTrailingCommas(input: string): string {
  let result = '';
  let inString = false;
  let escaped = false;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    const next = input[i + 1];

    if (inString) {
      result += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      result += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      i += 2;
      while (i < input.length && input[i] !== '\n') {
        i += 1;
      }
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    result += ch;
    i += 1;
  }

  return result.replace(/,\s*([}\]])/g, '$1');
}

function isLikelyHtmlOrTextFallback(res: Response, buffer: ArrayBuffer): boolean {
  const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
  if (
    contentType.includes('text/html') ||
    contentType.includes('application/json') ||
    contentType.includes('application/javascript')
  ) {
    return true;
  }

  if (buffer.byteLength < 16) {
    return true;
  }

  const sample = new Uint8Array(buffer, 0, Math.min(64, buffer.byteLength));
  let idx = 0;
  while (
    idx < sample.length &&
    (sample[idx] === 0x20 || sample[idx] === 0x09 || sample[idx] === 0x0a || sample[idx] === 0x0d)
  ) {
    idx += 1;
  }
  if (idx < sample.length && sample[idx] === 0x3c /* '<' */) {
    const prefix = String.fromCharCode(
      ...sample.slice(idx, Math.min(sample.length, idx + 15))
    ).toLowerCase();
    if (
      prefix.startsWith('<!doctype') ||
      prefix.startsWith('<html') ||
      prefix.startsWith('<head') ||
      prefix.startsWith('<body') ||
      prefix.startsWith('<!--')
    ) {
      return true;
    }
  }

  return false;
}

class WavLoader {
  private manifestLoaded = false;
  private manifestPromise: Promise<void> | null = null;
  private probeAll = true;
  private hasAutoIndex = false;
  private availableFiles = new Set<string>();
  private assetCache = new Map<string, LoadedAudioAsset | null>();
  private inFlight = new Map<string, Promise<LoadedAudioAsset | null>>();
  private urlExistsCache = new Map<string, boolean>();
  private poolCache = new Map<string, string[]>();

  public ensureManifest(): Promise<void> {
    if (this.manifestLoaded) return Promise.resolve();
    if (this.manifestPromise) return this.manifestPromise;

    this.manifestPromise = (async () => {
      if (typeof fetch === 'undefined') {
        this.manifestLoaded = true;
        return;
      }

      const loadAutoIndex = async () => {
        try {
          const res = await fetch(AUTO_INDEX_URL, { cache: 'no-cache' });
          if (!res.ok) return;
          const rawText = await res.text();
          if (rawText.trimStart().startsWith('<')) return;
          const data = JSON.parse(rawText) as { files?: unknown };
          if (Array.isArray(data.files)) {
            this.hasAutoIndex = true;
            for (const filePath of data.files) {
              if (typeof filePath === 'string' && filePath.trim()) {
                this.availableFiles.add(normalizeAudioPath(filePath));
              }
            }
          }
        } catch {
          // Static hosting without Vite auto-index plugin: fall back to manifest/probeAll
        }
      };

      const loadManifest = async () => {
        try {
          const response = await fetch(MANIFEST_URL, { cache: 'no-cache' });
          if (response.ok) {
            const rawText = await response.text();
            if (!rawText.trimStart().startsWith('<')) {
              const cleanJson = stripJsonCommentsAndTrailingCommas(rawText);
              const data = JSON.parse(cleanJson) as AudioManifest;
              if (typeof data.probeAll === 'boolean') {
                this.probeAll = data.probeAll;
              }
              if (Array.isArray(data.files)) {
                for (const filePath of data.files) {
                  if (typeof filePath === 'string' && filePath.trim()) {
                    this.availableFiles.add(normalizeAudioPath(filePath));
                  }
                }
              }
            }
          }
        } catch (err) {
          console.warn('[Penumbra Audio] Falha ao ler manifest.json:', err);
        }
      };

      try {
        await Promise.all([loadAutoIndex(), loadManifest()]);
      } finally {
        this.manifestLoaded = true;
      }
    })();

    return this.manifestPromise;
  }

  public getManifestSummary(): {
    loaded: boolean;
    probeAll: boolean;
    hasAutoIndex: boolean;
    fileCount: number;
  } {
    return {
      loaded: this.manifestLoaded,
      probeAll: this.probeAll,
      hasAutoIndex: this.hasAutoIndex,
      fileCount: this.availableFiles.size,
    };
  }

  public registerLocalWav(path: string) {
    const normalized = normalizeAudioPath(path);
    this.availableFiles.add(normalized);
    this.assetCache.delete(normalized);
    this.urlExistsCache.delete(normalized);
    this.poolCache.clear();
  }

  public canAttemptPath(path: string): boolean {
    const normalized = normalizeAudioPath(path);
    if (this.hasAutoIndex) {
      return this.availableFiles.has(normalized);
    }
    return this.probeAll || this.availableFiles.has(normalized);
  }

  /**
   * Lightweight existence check for streaming HTMLAudioElement tracks (music/ambient),
   * avoiding downloading full multi-megabyte WAVs twice.
   */
  public async verifyStreamableUrl(url: string): Promise<boolean> {
    const normalized = normalizeAudioPath(url);
    if (this.urlExistsCache.has(normalized)) {
      return this.urlExistsCache.get(normalized) ?? false;
    }

    if (typeof fetch === 'undefined') return false;

    try {
      // Request first 64 bytes with Range header if supported, falling back cleanly if server sends full file
      const res = await fetch(normalized, {
        cache: 'no-cache',
        headers: { Range: 'bytes=0-63' },
      });
      if (!res.ok) {
        this.urlExistsCache.set(normalized, false);
        return false;
      }
      const buf = await res.arrayBuffer();
      const valid = !isLikelyHtmlOrTextFallback(res, buf);
      this.urlExistsCache.set(normalized, valid);
      return valid;
    } catch {
      this.urlExistsCache.set(normalized, false);
      return false;
    }
  }

  /**
   * Resolves the first playable streamable URL from candidates (for opening.wav or explicit admin preview).
   */
  public async findFirstStreamableUrl(candidates: readonly string[]): Promise<string | null> {
    await this.ensureManifest();

    const normalizedCandidates = candidates.map(normalizeAudioPath);
    const ordered = [
      ...normalizedCandidates.filter((u) => this.availableFiles.has(u)),
      ...normalizedCandidates.filter((u) => !this.availableFiles.has(u)),
    ];

    for (const url of ordered) {
      if (!this.canAttemptPath(url)) {
        continue;
      }
      if (await this.verifyStreamableUrl(url)) {
        return url;
      }
    }
    return null;
  }

  /**
   * Discovers a pool of numbered local tracks such as ost_01..ost_10, amb_01..amb_10, room_01..room_10.
   * Always includes all matching entries from _index.json / manifest.json; when no auto-index is
   * present and probeAll is enabled, also probes numbered slots across canonical and root folders.
   */
  public async discoverNumberedPool(
    poolKey: string,
    filenameRegex: RegExp,
    canonicalFolder: string,
    prefix: string,
    maxProbeCount = 12,
    includeAllInCanonicalFolder = false,
    includeUnnumberedBase = false
  ): Promise<string[]> {
    await this.ensureManifest();

    if (this.poolCache.has(poolKey)) {
      return this.poolCache.get(poolKey) ?? [];
    }

    const found = new Set<string>();
    const folderMarker = `/assets/audio/${canonicalFolder}/`;
    const audioExtRe = /\.(wav|mp3|ogg|flac)$/i;

    // 1. Collect any matching entries listed in _index.json or manifest.json (supports unlimited count!)
    for (const fileUrl of this.availableFiles) {
      const fileName = fileUrl.split('/').pop() ?? '';
      const inCanonicalFolder =
        includeAllInCanonicalFolder &&
        fileUrl.includes(folderMarker) &&
        audioExtRe.test(fileName);
      if (inCanonicalFolder || filenameRegex.test(fileName)) {
        if (this.hasAutoIndex || (await this.verifyStreamableUrl(fileUrl))) {
          found.add(fileUrl);
        }
      }
    }

    // 2. If no auto-index is available and probeAll is active, probe base + numbered slots 01..maxProbeCount
    if (!this.hasAutoIndex && this.probeAll) {
      if (includeUnnumberedBase) {
        const baseCandidates = [
          ...expandAudioExtensions(`/assets/audio/${canonicalFolder}/${prefix}.wav`),
          ...expandAudioExtensions(`/assets/audio/${prefix}.wav`),
        ].map(normalizeAudioPath);

        if (!baseCandidates.some((u) => found.has(u))) {
          for (const candidate of baseCandidates) {
            if (await this.verifyStreamableUrl(candidate)) {
              found.add(candidate);
              break;
            }
          }
        }
      }

      let consecutiveMisses = 0;
      for (let i = 1; i <= maxProbeCount; i++) {
        const num = String(i).padStart(2, '0');
        const slotCandidates = [
          ...expandAudioExtensions(`/assets/audio/${canonicalFolder}/${prefix}_${num}.wav`),
          ...expandAudioExtensions(`/assets/audio/${prefix}_${num}.wav`),
        ].map(normalizeAudioPath);

        // Skip probing if already discovered via manifest
        if (slotCandidates.some((u) => found.has(u))) {
          consecutiveMisses = 0;
          continue;
        }

        let matchedSlot = false;
        for (const candidate of slotCandidates) {
          if (await this.verifyStreamableUrl(candidate)) {
            found.add(candidate);
            matchedSlot = true;
            break;
          }
        }

        if (matchedSlot) {
          consecutiveMisses = 0;
        } else {
          consecutiveMisses += 1;
          if (consecutiveMisses >= 2) {
            break;
          }
        }
      }
    }

    const list = Array.from(found).sort();
    this.poolCache.set(poolKey, list);
    return list;
  }

  public async loadFirstAvailable(
    ctx: AudioContext,
    candidates: readonly string[]
  ): Promise<LoadedAudioAsset | null> {
    await this.ensureManifest();

    const normalizedCandidates = candidates.map(normalizeAudioPath);
    const ordered = [
      ...normalizedCandidates.filter((u) => this.availableFiles.has(u)),
      ...normalizedCandidates.filter((u) => !this.availableFiles.has(u)),
    ];

    for (const url of ordered) {
      if (!this.canAttemptPath(url)) {
        continue;
      }
      const asset = await this.loadAudio(ctx, url);
      if (asset) {
        return asset;
      }
    }
    return null;
  }

  private async loadAudio(ctx: AudioContext, url: string): Promise<LoadedAudioAsset | null> {
    if (this.assetCache.has(url)) {
      return this.assetCache.get(url) ?? null;
    }

    const existing = this.inFlight.get(url);
    if (existing) {
      return existing;
    }

    const task = (async (): Promise<LoadedAudioAsset | null> => {
      try {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) {
          this.assetCache.set(url, null);
          return null;
        }
        const arrayBuffer = await res.arrayBuffer();
        if (isLikelyHtmlOrTextFallback(res, arrayBuffer)) {
          this.assetCache.set(url, null);
          return null;
        }

        try {
          const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
          const asset: LoadedAudioAsset = { kind: 'buffer', buffer: decoded, url };
          this.assetCache.set(url, asset);
          return asset;
        } catch {
          const asset: LoadedAudioAsset = { kind: 'element', url };
          this.assetCache.set(url, asset);
          return asset;
        }
      } catch {
        this.assetCache.set(url, null);
        return null;
      } finally {
        this.inFlight.delete(url);
      }
    })();

    this.inFlight.set(url, task);
    return task;
  }
}

export const wavLoader = new WavLoader();
