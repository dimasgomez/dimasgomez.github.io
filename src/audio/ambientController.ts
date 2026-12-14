/**
 * Manages background audio channels with independent Music and SFX switches:
 * - Music channel (`musicEnabled`):
 *   - Opening theme loop on the Title screen (opening.wav)
 *   - Dungeon Soundtrack shuffle-bag loop with short intervals (ost_01, ost_02, ...)
 * - Ambient SFX channel (`sfxEnabled`):
 *   - Dungeon Ambient shuffle-bag loop across all tracks in /assets/audio/ambient/
 *     (amb_01..amb_06+, any supported extension), with smooth fades, room-change rotation,
 *     and duration-capped rotation so long ambient tracks never drone on indefinitely.
 * - Standalone preview playback for /admin sound testing
 */

import { expandAudioExtensions } from './cardAudioCatalog';
import { wavLoader } from './wavLoader';

export type MusicMode = 'silent' | 'title' | 'dungeon';

interface LoopChannel {
  audio: HTMLAudioElement | null;
  timerId: number | null;
  rotateTimerId: number | null;
  lastUrl: string | null;
  queue: string[];
  pool: string[];
  startedAtMs: number;
  volume: number;
  triggerNext: ((delayMs?: number) => void) | null;
}

const AMBIENT_MIN_PLAY_BEFORE_ROOM_ROTATE_MS = 10_000;
const AMBIENT_MAX_SINGLE_TRACK_MS = 38_000;
const AMBIENT_FADE_IN_MS = 650;
const AMBIENT_FADE_OUT_MS = 850;

function createEmptyChannel(volume: number): LoopChannel {
  return {
    audio: null,
    timerId: null,
    rotateTimerId: null,
    lastUrl: null,
    queue: [],
    pool: [],
    startedAtMs: 0,
    volume,
    triggerNext: null,
  };
}

/**
 * Fisher-Yates shuffle that avoids starting the new bag with `avoidFirst` when pool.length > 1.
 */
function buildShuffledBag(pool: readonly string[], avoidFirst: string | null): string[] {
  const bag = [...pool];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = bag[i];
    bag[i] = bag[j];
    bag[j] = tmp;
  }
  if (bag.length > 1 && avoidFirst && bag[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
    const tmp = bag[0];
    bag[0] = bag[swapIdx];
    bag[swapIdx] = tmp;
  }
  return bag;
}

function dequeueFromShuffleBag(channel: LoopChannel, pool: readonly string[]): string | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  // Keep only entries still in the active pool
  channel.queue = channel.queue.filter((u) => pool.includes(u));
  if (channel.queue.length === 0) {
    channel.queue = buildShuffledBag(pool, channel.lastUrl);
  }
  const next = channel.queue.shift() ?? pool[0];
  return next;
}

function randomBetween(minMs: number, maxMs: number): number {
  return minMs + Math.floor(Math.random() * Math.max(1, maxMs - minMs));
}

function fadeAudioVolume(
  audio: HTMLAudioElement,
  fromVolume: number,
  toVolume: number,
  durationMs: number,
  onComplete?: () => void
) {
  if (typeof window === 'undefined' || durationMs <= 0) {
    audio.volume = Math.max(0, Math.min(1, toVolume));
    onComplete?.();
    return;
  }
  const start = performance.now();
  const clampedFrom = Math.max(0, Math.min(1, fromVolume));
  const clampedTo = Math.max(0, Math.min(1, toVolume));
  audio.volume = clampedFrom;

  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    audio.volume = Math.max(0, Math.min(1, clampedFrom + (clampedTo - clampedFrom) * progress));
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      onComplete?.();
    }
  };
  window.requestAnimationFrame(step);
}

export class AmbientController {
  private mode: MusicMode = 'silent';
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicGen = 0;
  private ambGen = 0;
  private unlockBound = false;

  private openingAudio: HTMLAudioElement | null = null;
  private previewAudio: HTMLAudioElement | null = null;

  private ostChannel: LoopChannel = createEmptyChannel(0.36);
  private ambChannel: LoopChannel = createEmptyChannel(0.32);

  public setEnabled(enabled: boolean) {
    this.setMusicEnabled(enabled);
    this.setSfxEnabled(enabled);
  }

  public setMusicEnabled(enabled: boolean) {
    if (this.musicEnabled === enabled) return;
    this.musicEnabled = enabled;
    this.applyMusicChannel();
  }

  public setSfxEnabled(enabled: boolean) {
    if (this.sfxEnabled === enabled) return;
    this.sfxEnabled = enabled;
    this.applyAmbientChannel();
  }

  public setMode(nextMode: MusicMode) {
    if (this.mode === nextMode) {
      return;
    }
    this.mode = nextMode;
    this.applyMusicChannel();
    this.applyAmbientChannel();
  }

  /**
   * Called when starting a new run so ambient audio rotates to a fresh shuffled track
   * even if the player was already in 'dungeon' mode.
   */
  public rotateAmbientOnNewRun() {
    if (!this.sfxEnabled || this.mode !== 'dungeon') return;
    if (this.ambChannel.pool.length <= 1 || !this.ambChannel.triggerNext) return;
    this.fadeOutActiveChannelAudio(this.ambChannel, 500);
    this.ambChannel.triggerNext(400);
  }

  /**
   * Called when entering a new room. If the current ambient sound has played long enough,
   * smoothly crossfades into the next randomized ambient sound in the shuffle bag.
   */
  public rotateAmbientOnRoomChange() {
    if (!this.sfxEnabled || this.mode !== 'dungeon') return;
    if (this.ambChannel.pool.length <= 1 || !this.ambChannel.triggerNext) return;

    const currentAudio = this.ambChannel.audio;
    if (!currentAudio) return;

    const elapsedMs = Date.now() - this.ambChannel.startedAtMs;
    if (elapsedMs < AMBIENT_MIN_PLAY_BEFORE_ROOM_ROTATE_MS) {
      return;
    }

    this.fadeOutActiveChannelAudio(this.ambChannel, AMBIENT_FADE_OUT_MS);
    this.ambChannel.triggerNext(randomBetween(450, 1100));
  }

  public stopAllPlayback() {
    this.musicGen += 1;
    this.ambGen += 1;
    this.stopOpening();
    this.stopChannel(this.ostChannel);
    this.stopChannel(this.ambChannel);
    this.stopPreview();
  }

  public stopPreview() {
    if (this.previewAudio) {
      this.previewAudio.pause();
      this.previewAudio.currentTime = 0;
      this.previewAudio = null;
    }
  }

  /**
   * Plays a specific local long-form file on demand (used by /admin Teste de som).
   */
  public async playPreviewUrl(candidates: readonly string[], volume = 0.65): Promise<string | null> {
    this.stopPreview();
    const url = await wavLoader.findFirstStreamableUrl(candidates);
    if (!url || typeof Audio === 'undefined') {
      return null;
    }
    const audio = new Audio(url);
    audio.volume = volume;
    this.previewAudio = audio;
    audio.addEventListener('ended', () => {
      if (this.previewAudio === audio) {
        this.previewAudio = null;
      }
    });
    try {
      await audio.play();
      return url;
    } catch {
      return null;
    }
  }

  private applyMusicChannel() {
    this.musicGen += 1;
    const gen = this.musicGen;

    this.stopOpening();
    this.stopChannel(this.ostChannel);

    if (!this.musicEnabled || this.mode === 'silent' || typeof window === 'undefined') {
      return;
    }

    if (this.mode === 'title') {
      void this.startOpeningLoop(gen);
    } else if (this.mode === 'dungeon') {
      void this.startRandomPoolLoop({
        isAlive: () => this.musicEnabled && this.musicGen === gen,
        channel: this.ostChannel,
        poolKey: 'ost',
        regex: /^ost_\d+\.(wav|mp3|ogg|flac)$/i,
        folder: 'music',
        prefix: 'ost',
        includeAllInFolder: false,
        volume: 0.36,
        minGapMs: 2500,
        maxGapMs: 5500,
        initialDelayMs: 600,
        maxTrackMs: null,
        useFade: false,
      });
    }
  }

  private applyAmbientChannel() {
    this.ambGen += 1;
    const gen = this.ambGen;

    this.stopChannel(this.ambChannel);

    if (!this.sfxEnabled || this.mode !== 'dungeon' || typeof window === 'undefined') {
      return;
    }

    void this.startRandomPoolLoop({
      isAlive: () => this.sfxEnabled && this.ambGen === gen,
      channel: this.ambChannel,
      poolKey: 'amb',
      regex: /^amb_\d+\.(wav|mp3|ogg|flac)$/i,
      folder: 'ambient',
      prefix: 'amb',
      includeAllInFolder: true,
      volume: 0.32,
      minGapMs: 1200,
      maxGapMs: 3600,
      initialDelayMs: 250,
      maxTrackMs: AMBIENT_MAX_SINGLE_TRACK_MS,
      useFade: true,
    });
  }

  private stopOpening() {
    if (this.openingAudio) {
      this.openingAudio.pause();
      this.openingAudio.currentTime = 0;
      this.openingAudio = null;
    }
  }

  private clearChannelTimers(channel: LoopChannel) {
    if (typeof window === 'undefined') return;
    if (channel.timerId !== null) {
      window.clearTimeout(channel.timerId);
      channel.timerId = null;
    }
    if (channel.rotateTimerId !== null) {
      window.clearTimeout(channel.rotateTimerId);
      channel.rotateTimerId = null;
    }
  }

  private fadeOutActiveChannelAudio(channel: LoopChannel, durationMs: number) {
    this.clearChannelTimers(channel);
    const audio = channel.audio;
    channel.audio = null;
    channel.startedAtMs = 0;
    if (!audio) return;

    const currentVol = audio.volume;
    fadeAudioVolume(audio, currentVol, 0, durationMs, () => {
      audio.pause();
      audio.currentTime = 0;
    });
  }

  private stopChannel(channel: LoopChannel) {
    this.clearChannelTimers(channel);
    channel.triggerNext = null;
    channel.startedAtMs = 0;
    if (channel.audio) {
      channel.audio.pause();
      channel.audio.currentTime = 0;
      channel.audio = null;
    }
  }

  private bindGestureUnlockOnce() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const onInteract = () => {
      this.unlockBound = false;
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('keydown', onInteract);
      if (this.musicEnabled && this.mode === 'title') {
        if (this.openingAudio && this.openingAudio.paused) {
          void this.openingAudio.play().catch(() => {});
        } else if (!this.openingAudio) {
          this.applyMusicChannel();
        }
      } else if (this.mode === 'dungeon') {
        if (this.musicEnabled && this.ostChannel.audio && this.ostChannel.audio.paused) {
          void this.ostChannel.audio.play().catch(() => {});
        }
        if (this.sfxEnabled && this.ambChannel.audio && this.ambChannel.audio.paused) {
          void this.ambChannel.audio.play().catch(() => {});
        }
      }
    };

    window.addEventListener('pointerdown', onInteract, { once: true });
    window.addEventListener('keydown', onInteract, { once: true });
  }

  private async startOpeningLoop(gen: number) {
    const candidates = [
      ...expandAudioExtensions('/assets/audio/music/opening.wav'),
      ...expandAudioExtensions('/assets/audio/opening.wav'),
    ];
    const url = await wavLoader.findFirstStreamableUrl(candidates);
    if (!url || !this.musicEnabled || this.musicGen !== gen || typeof Audio === 'undefined') {
      return;
    }

    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = 0.45;
    this.openingAudio = audio;

    try {
      await audio.play();
    } catch {
      this.bindGestureUnlockOnce();
    }
  }

  private async startRandomPoolLoop(opts: {
    isAlive: () => boolean;
    channel: LoopChannel;
    poolKey: string;
    regex: RegExp;
    folder: string;
    prefix: string;
    includeAllInFolder: boolean;
    volume: number;
    minGapMs: number;
    maxGapMs: number;
    initialDelayMs: number;
    maxTrackMs: number | null;
    useFade: boolean;
  }) {
    const {
      isAlive,
      channel,
      poolKey,
      regex,
      folder,
      prefix,
      includeAllInFolder,
      volume,
      minGapMs,
      maxGapMs,
      initialDelayMs,
      maxTrackMs,
      useFade,
    } = opts;

    const pool = await wavLoader.discoverNumberedPool(
      poolKey,
      regex,
      folder,
      prefix,
      16,
      includeAllInFolder
    );
    if (pool.length === 0 || !isAlive()) {
      return;
    }

    channel.pool = pool;
    channel.volume = volume;

    const scheduleNext = (delayMs: number) => {
      if (!isAlive() || typeof window === 'undefined') return;
      this.clearChannelTimers(channel);
      channel.timerId = window.setTimeout(() => {
        channel.timerId = null;
        void playNext();
      }, delayMs);
    };

    channel.triggerNext = (delayMs = 0) => {
      scheduleNext(delayMs);
    };

    const playNext = async () => {
      if (!isAlive() || typeof Audio === 'undefined') return;
      const nextUrl = dequeueFromShuffleBag(channel, pool);
      if (!nextUrl) return;
      channel.lastUrl = nextUrl;

      const audio = new Audio(nextUrl);
      audio.volume = useFade ? 0.01 : volume;
      channel.audio = audio;
      channel.startedAtMs = Date.now();

      const onFinished = () => {
        if (channel.audio === audio) {
          channel.audio = null;
          channel.startedAtMs = 0;
          if (channel.rotateTimerId !== null && typeof window !== 'undefined') {
            window.clearTimeout(channel.rotateTimerId);
            channel.rotateTimerId = null;
          }
          if (isAlive()) {
            scheduleNext(randomBetween(minGapMs, maxGapMs));
          }
        }
      };

      audio.addEventListener('ended', onFinished, { once: true });
      audio.addEventListener('error', onFinished, { once: true });

      try {
        await audio.play();
        if (!isAlive() || channel.audio !== audio) {
          audio.pause();
          return;
        }
        if (useFade) {
          fadeAudioVolume(audio, 0.01, volume, AMBIENT_FADE_IN_MS);
        }
        if (maxTrackMs && pool.length > 1 && typeof window !== 'undefined') {
          channel.rotateTimerId = window.setTimeout(() => {
            channel.rotateTimerId = null;
            if (isAlive() && channel.audio === audio) {
              this.fadeOutActiveChannelAudio(channel, AMBIENT_FADE_OUT_MS);
              scheduleNext(randomBetween(minGapMs, maxGapMs));
            }
          }, maxTrackMs);
        }
      } catch (err) {
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError') {
          this.bindGestureUnlockOnce();
        } else {
          // Skip unreadable/unsupported file and advance to another track in the bag
          onFinished();
        }
      }
    };

    scheduleNext(initialDelayMs);
  }
}

export const ambientController = new AmbientController();
