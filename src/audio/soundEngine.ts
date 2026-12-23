import { CombatMode, ScoundrelCard } from '../engine/types';
import { ambientController, MusicMode } from './ambientController';
import {
  expandAudioExtensions,
  findStrongestMonster,
  getCardWavCandidates,
  getMonsterAudioProfile,
  getMonsterSuitAudioCandidates,
  getPotionAudioCandidates,
  getPotionHoverAudioCandidates,
  getPotionIntroAudioCandidates,
  getPotionTier,
  getWeaponAudioProfile,
  MonsterArchetype,
  MonsterSuit,
  PotionSoundTier,
  WeaponSoundFamily,
} from './cardAudioCatalog';
import {
  playCardHoverSynth,
  playFleeSequenceSynth,
  playMonsterBattleSynth,
  playMonsterEntranceSynth,
  playPotionSynth,
  playRoomTraversalSynth,
  playWeaponEquipSynth,
} from './synthProfiles';
import { wavLoader } from './wavLoader';

export type SoundEffect =
  | 'deal'
  | 'weapon_equip'
  | 'slash'
  | 'barehanded'
  | 'potion'
  | 'potion_wasted'
  | 'flee'
  | 'victory'
  | 'defeat';

export interface PlaybackReport {
  source: 'file_webaudio' | 'file_htmlaudio' | 'synth' | 'missing';
  url?: string;
  candidates: string[];
  timestamp: number;
}

type PlaybackListener = (report: PlaybackReport) => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private generation = 0;
  private listeners = new Set<PlaybackListener>();
  private lastTraversalUrl: string | null = null;
  private lastFleeUrl: string | null = null;
  private traversalCounter = 0;
  private lastHoverAt = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      void wavLoader.ensureManifest();
    }
  }

  public setEnabled(value: boolean) {
    this.setSfxEnabled(value);
    this.setMusicEnabled(value);
  }

  public isEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setSfxEnabled(value: boolean) {
    this.sfxEnabled = value;
    ambientController.setSfxEnabled(value);
    if (!value) {
      this.clearScheduled();
    }
  }

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public setMusicEnabled(value: boolean) {
    this.musicEnabled = value;
    ambientController.setMusicEnabled(value);
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicMode(mode: MusicMode) {
    ambientController.setMode(mode);
  }

  public rotateAmbientForRoom() {
    ambientController.rotateAmbientOnRoomChange();
  }

  public rotateAmbientForNewRun() {
    ambientController.rotateAmbientOnNewRun();
  }

  public stopLongPreview() {
    ambientController.stopPreview();
  }

  public clearScheduled() {
    this.generation += 1;
  }

  public registerLocalWav(path: string) {
    wavLoader.registerLocalWav(path);
  }

  public subscribePlayback(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitReport(report: PlaybackReport) {
    for (const listener of this.listeners) {
      listener(report);
    }
  }

  private getContext(): AudioContext | null {
    if (!this.sfxEnabled || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playHtmlAudio(url: string, volume: number, delayMs: number, gen: number): Promise<boolean> {
    return new Promise((resolve) => {
      const start = () => {
        if (!this.sfxEnabled || this.generation !== gen || typeof Audio === 'undefined') {
          resolve(false);
          return;
        }
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, volume));
        audio
          .play()
          .then(() => resolve(true))
          .catch(() => resolve(false));
      };

      if (delayMs > 0) {
        window.setTimeout(start, delayMs);
      } else {
        start();
      }
    });
  }

  /**
   * Unlocks/resumes AudioContext synchronously on user gesture, resolves local audio across
   * .wav/.mp3/.ogg/.flac (with HTMLAudioElement fallback for exotic codecs), and falls back
   * to bespoke Web Audio synthesis if no local file is present.
   */
  private playBufferOrFallback(
    candidates: readonly string[],
    fallback: (ctx: AudioContext, startAt: number) => void,
    volume = 0.9,
    delayMs = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const currentGen = this.generation;
    const requestedAt = ctx.currentTime + Math.max(0, delayMs) / 1000;

    const run = async () => {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }

      const asset = await wavLoader.loadFirstAvailable(ctx, candidates);
      if (!this.sfxEnabled || this.generation !== currentGen) return;

      const startAt = Math.max(ctx.currentTime + 0.01, requestedAt);

      if (asset?.kind === 'buffer') {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = asset.buffer;
        gain.gain.setValueAtTime(volume, startAt);
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(startAt);
        this.emitReport({
          source: 'file_webaudio',
          url: asset.url,
          candidates: [...candidates],
          timestamp: Date.now(),
        });
        return;
      }

      if (asset?.kind === 'element') {
        const remainingDelayMs = Math.max(0, Math.round((startAt - ctx.currentTime) * 1000));
        const ok = await this.playHtmlAudio(asset.url, volume, remainingDelayMs, currentGen);
        if (ok) {
          this.emitReport({
            source: 'file_htmlaudio',
            url: asset.url,
            candidates: [...candidates],
            timestamp: Date.now(),
          });
          return;
        }
      }

      if (!this.sfxEnabled || this.generation !== currentGen) return;
      fallback(ctx, Math.max(ctx.currentTime + 0.01, requestedAt));
      this.emitReport({
        source: 'synth',
        candidates: [...candidates],
        timestamp: Date.now(),
      });
    };

    void run();
  }

  /**
   * Plays a random dungeon traversal sound (crossing a door, iron gate, leap across chasm, etc.)
   * from rooms/room_01, room_02, ... or falls back to procedural traversal synthesis.
   */
  public playRoomTraversal(delayMs = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const currentGen = this.generation;
    const variant = this.traversalCounter++;
    const requestedAt = ctx.currentTime + Math.max(0, delayMs) / 1000;

    const run = async () => {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }

      const pool = await wavLoader.discoverNumberedPool(
        'room',
        /^room_\d+\.(wav|mp3|ogg|flac)$/i,
        'rooms',
        'room',
        12
      );
      if (!this.sfxEnabled || this.generation !== currentGen) return;

      if (pool.length > 0) {
        const filtered = pool.length > 1 ? pool.filter((u) => u !== this.lastTraversalUrl) : pool;
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] ?? pool[0];
        this.lastTraversalUrl = chosen;

        const asset = await wavLoader.loadFirstAvailable(ctx, [chosen]);
        if (!this.sfxEnabled || this.generation !== currentGen) return;

        const startAt = Math.max(ctx.currentTime + 0.01, requestedAt);
        if (asset?.kind === 'buffer') {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = asset.buffer;
          gain.gain.setValueAtTime(0.72, startAt);
          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(startAt);
          this.emitReport({
            source: 'file_webaudio',
            url: asset.url,
            candidates: [chosen],
            timestamp: Date.now(),
          });
          return;
        }
        if (asset?.kind === 'element') {
          const remMs = Math.max(0, Math.round((startAt - ctx.currentTime) * 1000));
          const ok = await this.playHtmlAudio(asset.url, 0.72, remMs, currentGen);
          if (ok) {
            this.emitReport({
              source: 'file_htmlaudio',
              url: asset.url,
              candidates: [chosen],
              timestamp: Date.now(),
            });
            return;
          }
        }
      }

      if (!this.sfxEnabled || this.generation !== currentGen) return;
      playRoomTraversalSynth(ctx, variant, Math.max(ctx.currentTime + 0.01, requestedAt));
      this.emitReport({
        source: 'synth',
        candidates: ['/assets/audio/rooms/room_01.wav'],
        timestamp: Date.now(),
      });
    };

    void run();
  }

  public playSpecificRoomTraversal(index: number) {
    const num = String(index).padStart(2, '0');
    const candidates = [
      ...expandAudioExtensions(`/assets/audio/rooms/room_${num}.wav`),
      ...expandAudioExtensions(`/assets/audio/room_${num}.wav`),
    ];
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playRoomTraversalSynth(ctx, index - 1, startAt);
      },
      0.75,
      0
    );
  }

  public async playOpeningPreview() {
    const candidates = [
      ...expandAudioExtensions('/assets/audio/music/opening.wav'),
      ...expandAudioExtensions('/assets/audio/opening.wav'),
    ];
    const url = await ambientController.playPreviewUrl(candidates, 0.55);
    this.emitReport({
      source: url ? 'file_htmlaudio' : 'missing',
      url: url ?? undefined,
      candidates,
      timestamp: Date.now(),
    });
  }

  public async playOstPreview(index: number) {
    const num = String(index).padStart(2, '0');
    const candidates = [
      ...expandAudioExtensions(`/assets/audio/music/ost_${num}.wav`),
      ...expandAudioExtensions(`/assets/audio/ost_${num}.wav`),
    ];
    const url = await ambientController.playPreviewUrl(candidates, 0.5);
    this.emitReport({
      source: url ? 'file_htmlaudio' : 'missing',
      url: url ?? undefined,
      candidates,
      timestamp: Date.now(),
    });
  }

  public async playAmbientPreview(index: number) {
    const num = String(index).padStart(2, '0');
    const candidates = [
      ...expandAudioExtensions(`/assets/audio/ambient/amb_${num}.wav`),
      ...expandAudioExtensions(`/assets/audio/amb_${num}.wav`),
    ];
    const url = await ambientController.playPreviewUrl(candidates, 0.5);
    this.emitReport({
      source: url ? 'file_htmlaudio' : 'missing',
      url: url ?? undefined,
      candidates,
      timestamp: Date.now(),
    });
  }

  /**
   * Plays the entrance sound of the single most powerful monster in the given room.
   */
  public playRoomEntrance(cards: readonly ScoundrelCard[], delayMs = 200): ScoundrelCard | null {
    const strongest = findStrongestMonster(cards);
    if (!strongest) return null;
    this.playMonsterEntranceCard(strongest, delayMs);
    return strongest;
  }

  public playMonsterEntranceCard(card: ScoundrelCard, delayMs = 0) {
    if (card.category !== 'monster') return;
    const profile = getMonsterAudioProfile(card.value);
    const suit: MonsterSuit = card.suit === 'spades' ? 'spades' : 'clubs';
    const candidates = getCardWavCandidates(card, 'enter');
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playMonsterEntranceSynth(ctx, profile.archetype, startAt, suit);
      },
      0.92,
      delayMs
    );
  }

  public playMonsterEntranceByValue(value: number, delayMs = 0) {
    const profile = getMonsterAudioProfile(value);
    this.playBufferOrFallback(
      expandAudioExtensions(profile.enterWav),
      (ctx, startAt) => {
        playMonsterEntranceSynth(ctx, profile.archetype, startAt);
      },
      0.92,
      delayMs
    );
  }

  public playMonsterBattleCard(card: ScoundrelCard, combatMode: CombatMode) {
    if (card.category !== 'monster') return;
    const profile = getMonsterAudioProfile(card.value);
    const suit: MonsterSuit = card.suit === 'spades' ? 'spades' : 'clubs';
    const candidates = getCardWavCandidates(card, 'battle');
    this.playBufferOrFallback(candidates, (ctx, startAt) => {
      playMonsterBattleSynth(ctx, profile.archetype, combatMode, startAt, suit);
    });
  }

  public playMonsterBattleByValue(value: number, combatMode: CombatMode = 'weapon') {
    const profile = getMonsterAudioProfile(value);
    this.playBufferOrFallback(expandAudioExtensions(profile.battleWav), (ctx, startAt) => {
      playMonsterBattleSynth(ctx, profile.archetype, combatMode, startAt);
    });
  }

  /**
   * Plays a monster's suit/gender-specific entrance or battle sound (♣ female / ♠ male),
   * falling back automatically to the shared archetype file and then Web Audio synthesis.
   */
  public playMonsterByValueAndSuit(
    value: number,
    suit: MonsterSuit,
    phase: 'enter' | 'battle',
    combatMode: CombatMode = 'weapon',
    delayMs = 0
  ) {
    const profile = getMonsterAudioProfile(value);
    const candidates = getMonsterSuitAudioCandidates(value, suit, phase);
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        if (phase === 'enter') {
          playMonsterEntranceSynth(ctx, profile.archetype, startAt, suit);
        } else {
          playMonsterBattleSynth(ctx, profile.archetype, combatMode, startAt, suit);
        }
      },
      0.92,
      delayMs
    );
  }

  public playWeaponCard(card: ScoundrelCard) {
    if (card.category !== 'weapon') return;
    const profile = getWeaponAudioProfile(card.value);
    const candidates = getCardWavCandidates(card, 'equip');
    this.playBufferOrFallback(candidates, (ctx, startAt) => {
      playWeaponEquipSynth(ctx, profile.family, startAt);
    });
  }

  public playWeaponByValue(value: number) {
    const profile = getWeaponAudioProfile(value);
    const candidates = [
      ...expandAudioExtensions(`/assets/audio/cards/diamonds-${value}.wav`),
      ...expandAudioExtensions(profile.wavPath),
    ];
    this.playBufferOrFallback(candidates, (ctx, startAt) => {
      playWeaponEquipSynth(ctx, profile.family, startAt);
    });
  }

  public playWeaponFamily(family: WeaponSoundFamily) {
    this.playBufferOrFallback(
      expandAudioExtensions(`/assets/audio/weapons/${family}.wav`),
      (ctx, startAt) => {
        playWeaponEquipSynth(ctx, family, startAt);
      }
    );
  }

  public playPotionCard(card: ScoundrelCard, wasted: boolean) {
    if (card.category !== 'potion') return;
    this.playPotionByValue(card.value, wasted);
  }

  public playPotionByValue(value: number, wasted = false) {
    const tier: PotionSoundTier = getPotionTier(value, wasted);
    const candidates = getPotionAudioCandidates(value, wasted);
    this.playBufferOrFallback(candidates, (ctx, startAt) => {
      playPotionSynth(ctx, tier, startAt);
    });
  }

  public playPotionIntroCard(card: ScoundrelCard, delayMs = 0) {
    if (card.category !== 'potion') return;
    this.playPotionIntroByValue(card.value, delayMs);
  }

  public playPotionIntroByValue(value: number, delayMs = 0) {
    const tier: PotionSoundTier = getPotionTier(value, false);
    const candidates = getPotionIntroAudioCandidates(value);
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playPotionSynth(ctx, tier, startAt);
      },
      0.9,
      delayMs
    );
  }

  public playPotionTier(tier: PotionSoundTier) {
    this.playBufferOrFallback(
      expandAudioExtensions(`/assets/audio/potions/potion_${tier}.wav`),
      (ctx, startAt) => {
        playPotionSynth(ctx, tier, startAt);
      }
    );
  }

  public playPotionHoverByValue(value: number) {
    if (!this.sfxEnabled) return;
    const candidates = getPotionHoverAudioCandidates(value);
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playCardHoverSynth(ctx, 'potion', startAt);
      },
      0.42,
      0
    );
  }

  public playMonsterArchetype(archetype: MonsterArchetype, phase: 'enter' | 'battle', delayMs = 0) {
    const wavPath = `/assets/audio/monsters/${archetype}_${phase}.wav`;
    this.playBufferOrFallback(
      expandAudioExtensions(wavPath),
      (ctx, startAt) => {
        if (phase === 'enter') {
          playMonsterEntranceSynth(ctx, archetype, startAt);
        } else {
          playMonsterBattleSynth(ctx, archetype, 'weapon', startAt);
        }
      },
      0.92,
      delayMs
    );
  }

  /**
   * Subtle hover sound for cards: liquid for potions, metallic for weapons, creature cue for monsters.
   */
  public playCardHover(card: ScoundrelCard) {
    if (!this.sfxEnabled) return;
    const nowMs = Date.now();
    if (nowMs - this.lastHoverAt < 75) return;
    this.lastHoverAt = nowMs;

    if (card.category === 'monster') {
      const profile = getMonsterAudioProfile(card.value);
      const suitChar = card.suit === 'spades' ? 's' : 'c';
      const candidates = [
        ...(profile.archetype === 'succubus' && card.suit === 'spades'
          ? expandAudioExtensions('/assets/audio/monsters/incubus_hover.wav')
          : []),
        ...expandAudioExtensions(`/assets/audio/monsters/${profile.archetype}_hover_${suitChar}.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/${profile.archetype}_${suitChar}_hover.wav`),
        ...expandAudioExtensions(`/assets/audio/monsters/${profile.archetype}_hover.wav`),
        ...expandAudioExtensions('/assets/audio/sfx/hover_monster.wav'),
      ];
      this.playBufferOrFallback(
        candidates,
        (ctx, startAt) => {
          playCardHoverSynth(ctx, 'monster', startAt);
        },
        0.42,
        0
      );
      return;
    }

    if (card.category === 'potion') {
      this.playPotionHoverByValue(card.value);
      return;
    }

    this.playHoverCategory(card.category);
  }

  public playHoverCategory(category: 'potion' | 'weapon' | 'monster') {
    if (!this.sfxEnabled) return;
    const candidates =
      category === 'potion'
        ? getPotionHoverAudioCandidates(2)
        : expandAudioExtensions(`/assets/audio/sfx/hover_${category}.wav`);
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playCardHoverSynth(ctx, category, startAt);
      },
      0.42,
      0
    );
  }

  /**
   * Plays a randomized ~5-second fleeing sequence from local flee / flee_01..flee_10 files
   * (avoiding repeating the immediately previous file when 2+ variants exist),
   * or falls back to procedural fleeing synthesis.
   */
  public playFleeSequence() {
    const ctx = this.getContext();
    if (!ctx) return;

    const currentGen = this.generation;
    const requestedAt = ctx.currentTime;

    const run = async () => {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }

      const pool = await wavLoader.discoverNumberedPool(
        'flee',
        /^flee(?:_\d+)?\.(wav|mp3|ogg|flac)$/i,
        'sfx',
        'flee',
        10,
        false,
        true
      );
      if (!this.sfxEnabled || this.generation !== currentGen) return;

      if (pool.length > 0) {
        const filtered = pool.length > 1 ? pool.filter((u) => u !== this.lastFleeUrl) : pool;
        const chosen = filtered[Math.floor(Math.random() * filtered.length)] ?? pool[0];
        this.lastFleeUrl = chosen;

        const asset = await wavLoader.loadFirstAvailable(ctx, [chosen]);
        if (!this.sfxEnabled || this.generation !== currentGen) return;

        const startAt = Math.max(ctx.currentTime + 0.01, requestedAt);
        if (asset?.kind === 'buffer') {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = asset.buffer;
          gain.gain.setValueAtTime(0.88, startAt);
          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(startAt);
          this.emitReport({
            source: 'file_webaudio',
            url: asset.url,
            candidates: [chosen],
            timestamp: Date.now(),
          });
          return;
        }
        if (asset?.kind === 'element') {
          const remMs = Math.max(0, Math.round((startAt - ctx.currentTime) * 1000));
          const ok = await this.playHtmlAudio(asset.url, 0.88, remMs, currentGen);
          if (ok) {
            this.emitReport({
              source: 'file_htmlaudio',
              url: asset.url,
              candidates: [chosen],
              timestamp: Date.now(),
            });
            return;
          }
        }
      }

      if (!this.sfxEnabled || this.generation !== currentGen) return;
      playFleeSequenceSynth(ctx, Math.max(ctx.currentTime + 0.01, requestedAt));
      this.emitReport({
        source: 'synth',
        candidates: ['/assets/audio/sfx/flee.wav'],
        timestamp: Date.now(),
      });
    };

    void run();
  }

  public playSpecificFleeSound(index: number) {
    const num = String(index).padStart(2, '0');
    const candidates = [
      ...expandAudioExtensions(`/assets/audio/sfx/flee_${num}.wav`),
      ...expandAudioExtensions(`/assets/audio/flee_${num}.wav`),
    ];
    this.playBufferOrFallback(
      candidates,
      (ctx, startAt) => {
        playFleeSequenceSynth(ctx, startAt);
      },
      0.88,
      0
    );
  }

  public play(effect: SoundEffect, delayMs = 0) {
    this.playBufferOrFallback(
      expandAudioExtensions(`/assets/audio/sfx/${effect}.wav`),
      (ctx, startAt) => {
        this.playGenericSynth(ctx, effect, startAt);
      },
      0.85,
      delayMs
    );
  }

  private playGenericSynth(ctx: AudioContext, effect: SoundEffect, now: number) {
    switch (effect) {
      case 'deal':
        this.tone(ctx, 260, 180, 0.08, 'triangle', 0.07, now);
        break;
      case 'weapon_equip':
        playWeaponEquipSynth(ctx, 'longsword', now);
        break;
      case 'slash':
        this.tone(ctx, 540, 160, 0.14, 'sawtooth', 0.09, now);
        this.tone(ctx, 180, 90, 0.12, 'triangle', 0.1, now + 0.03);
        break;
      case 'barehanded':
        this.tone(ctx, 150, 58, 0.16, 'sine', 0.16, now);
        this.tone(ctx, 95, 45, 0.14, 'triangle', 0.11, now + 0.02);
        break;
      case 'potion':
        playPotionSynth(ctx, 'minor', now);
        break;
      case 'potion_wasted':
        playPotionSynth(ctx, 'wasted', now);
        break;
      case 'flee':
        playFleeSequenceSynth(ctx, now);
        break;
      case 'victory':
        this.tone(ctx, 392, 392, 0.16, 'triangle', 0.11, now);
        this.tone(ctx, 493.88, 493.88, 0.16, 'triangle', 0.11, now + 0.14);
        this.tone(ctx, 587.33, 587.33, 0.28, 'triangle', 0.13, now + 0.28);
        break;
      case 'defeat':
        this.tone(ctx, 220, 165, 0.25, 'sawtooth', 0.09, now);
        this.tone(ctx, 165, 110, 0.35, 'triangle', 0.11, now + 0.2);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const soundEngine = new SoundEngine();
