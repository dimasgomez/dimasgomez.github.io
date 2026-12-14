import { CombatMode } from '../engine/types';
import {
  MonsterArchetype,
  MonsterSuit,
  PotionSoundTier,
  WeaponSoundFamily,
} from './cardAudioCatalog';

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

function playTone(
  ctx: AudioContext,
  startFreq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  startTime: number,
  attack = 0.015
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

  gain.gain.setValueAtTime(0.0008, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(attack, duration * 0.45));
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

function playFilteredTone(
  ctx: AudioContext,
  startFreq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  filterType: BiquadFilterType,
  filterFreq: number,
  filterQ: number,
  volume: number,
  startTime: number,
  attack = 0.02
) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.setValueAtTime(filterQ, startTime);

  gain.gain.setValueAtTime(0.0008, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(attack, duration * 0.4));
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

function playFmGrowl(
  ctx: AudioContext,
  carrierStart: number,
  carrierEnd: number,
  modFreq: number,
  modDepth: number,
  duration: number,
  filterFreq: number,
  volume: number,
  startTime: number
) {
  const carrier = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  carrier.type = 'sawtooth';
  carrier.frequency.setValueAtTime(carrierStart, startTime);
  carrier.frequency.exponentialRampToValueAtTime(Math.max(24, carrierEnd), startTime + duration);

  mod.type = 'sine';
  mod.frequency.setValueAtTime(modFreq, startTime);
  modGain.gain.setValueAtTime(modDepth, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterFreq * 0.45), startTime + duration);
  filter.Q.setValueAtTime(3.2, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

  mod.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  carrier.start(startTime);
  mod.start(startTime);
  carrier.stop(startTime + duration + 0.04);
  mod.stop(startTime + duration + 0.04);
}

function playNoiseBurst(
  ctx: AudioContext,
  duration: number,
  filterType: BiquadFilterType,
  startFreq: number,
  endFreq: number,
  q: number,
  volume: number,
  startTime: number,
  attack = 0.01
) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(startFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
  filter.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0008, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(attack, duration * 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(startTime);
  source.stop(startTime + duration + 0.03);
}

/**
 * Monster entrance sounds tailored by intelligence and monster type:
 * Slime (watery bubbles), Ogre (roar), Lich (curse), Queen (laugh), King (imprecation), etc.
 */
export function playMonsterEntranceSynth(
  ctx: AudioContext,
  archetype: MonsterArchetype,
  now: number,
  suit?: MonsterSuit
) {
  const isFemaleVariant = suit === 'clubs';
  const isMaleVariant = suit === 'spades';

  switch (archetype) {
    case 'slime': {
      // Watery bubbling/squelching liquid pops
      const bubbles = [
        { offset: 0, f1: 240, f2: 640, dur: 0.11 },
        { offset: 0.09, f1: 310, f2: 820, dur: 0.1 },
        { offset: 0.18, f1: 210, f2: 560, dur: 0.12 },
        { offset: 0.29, f1: 350, f2: 920, dur: 0.1 },
      ];
      for (const b of bubbles) {
        playTone(ctx, b.f1, b.f2, b.dur, 'sine', 0.22, now + b.offset, 0.012);
        playFilteredTone(ctx, b.f1 * 1.4, b.f2 * 1.3, b.dur, 'triangle', 'bandpass', b.f2, 3.5, 0.14, now + b.offset, 0.012);
      }
      playNoiseBurst(ctx, 0.28, 'bandpass', 900, 380, 2.8, 0.12, now + 0.02);
      break;
    }

    case 'goblin': {
      // High-pitched mischievous chitter / skittering cackle (higher for 3♣ female, lower for 3♠ male)
      const pitch = isFemaleVariant ? 1.18 : isMaleVariant ? 0.88 : 1;
      const chirps = [
        { offset: 0, f1: 680 * pitch, f2: 1040 * pitch, dur: 0.08 },
        { offset: 0.09, f1: 880 * pitch, f2: 620 * pitch, dur: 0.08 },
        { offset: 0.18, f1: 760 * pitch, f2: 1180 * pitch, dur: 0.1 },
      ];
      for (const c of chirps) {
        playFilteredTone(ctx, c.f1, c.f2, c.dur, 'sawtooth', 'bandpass', 1450 * pitch, 2.8, 0.18, now + c.offset, 0.01);
        playTone(ctx, c.f1 * 1.02, c.f2 * 1.02, c.dur, 'triangle', 0.1, now + c.offset, 0.01);
      }
      break;
    }

    case 'hobgoblin': {
      // Gruff martial tribal bark + iron grunt (4♣ female brighter, 4♠ male deeper)
      const pitch = isFemaleVariant ? 1.24 : isMaleVariant ? 0.92 : 1;
      playFmGrowl(ctx, 210 * pitch, 140 * pitch, 34, 38, 0.2, 1100 * pitch, 0.24, now);
      playFmGrowl(ctx, 235 * pitch, 155 * pitch, 29, 42, 0.24, 1250 * pitch, 0.24, now + 0.18);
      break;
    }

    case 'skeleton': {
      // Dry rattling hollow bones clacking together (5♣ Dama Esqueleto higher/lighter, 5♠ Esqueleto Amaldiçoado deeper/heavier)
      const pitch = isFemaleVariant ? 1.2 : isMaleVariant ? 0.88 : 1;
      const clacks = [0, 0.06, 0.115, 0.185, 0.25];
      const freqs = [1350, 1780, 1180, 1950, 1420];
      clacks.forEach((offset, idx) => {
        const f = freqs[idx] * pitch;
        playNoiseBurst(ctx, 0.055, 'bandpass', f, f * 0.85, 6.5, 0.26, now + offset, 0.004);
        playTone(ctx, f * 0.65, f * 0.45, 0.045, 'triangle', 0.14, now + offset, 0.003);
      });
      if (isFemaleVariant) {
        playFilteredTone(ctx, 560, 420, 0.24, 'sine', 'bandpass', 920, 3.2, 0.08, now + 0.08, 0.04);
      }
      break;
    }

    case 'ghoul': {
      // Raspy wet predatory hiss & feral snarl (6♣ Estriga Carniceira sharper/higher, 6♠ Carniçal Voraz deeper/raspier)
      const pitch = isFemaleVariant ? 1.28 : isMaleVariant ? 0.86 : 1;
      playNoiseBurst(ctx, 0.38, 'bandpass', 2400 * pitch, 1100 * pitch, 3.2, 0.2, now, 0.03);
      playFmGrowl(ctx, 260 * pitch, 150 * pitch, 42, 46, 0.36, 1300 * pitch, 0.2, now + 0.04);
      break;
    }

    case 'ogre': {
      // Deep booming chest roar (7♣ Ogra higher & fiercer, 7♠ Ogro deeper)
      const pitch = isFemaleVariant ? 1.22 : isMaleVariant ? 0.94 : 1;
      playFmGrowl(ctx, 130 * pitch, 74 * pitch, 22, 48, 0.58, 920 * pitch, 0.28, now);
      playTone(ctx, 98 * pitch, 56 * pitch, 0.56, 'triangle', 0.22, now, 0.04);
      playNoiseBurst(ctx, 0.48, 'bandpass', 640 * pitch, 260 * pitch, 1.8, 0.2, now + 0.04, 0.04);
      break;
    }

    case 'wraith': {
      // 8♣ Banshee das Cinzas: piercing higher feminine wail · 8♠ Espectro Gélido: deeper hollow spectral groan
      const pitch = isFemaleVariant ? 1.32 : isMaleVariant ? 0.78 : 1;
      playFilteredTone(ctx, 490 * pitch, 660 * pitch, 0.26, 'sine', 'bandpass', 780 * pitch, 2.2, 0.22, now, 0.05);
      playFilteredTone(ctx, 660 * pitch, 390 * pitch, 0.44, 'triangle', 'bandpass', 680 * pitch, 2.4, 0.22, now + 0.19, 0.04);
      playNoiseBurst(ctx, 0.52, 'bandpass', 2100 * pitch, 2900 * pitch, 2.5, 0.11, now, 0.07);
      break;
    }

    case 'troll': {
      // Gravelly stone-hide guttural snort & rumble (9♣ Trola higher/fiercer matriarch, 9♠ Troll deeper abyssal beast)
      const pitch = isFemaleVariant ? 1.24 : isMaleVariant ? 0.92 : 1;
      playFmGrowl(ctx, 155 * pitch, 92 * pitch, 18, 52, 0.26, 1150 * pitch, 0.26, now);
      playFmGrowl(ctx, 122 * pitch, 68 * pitch, 21, 46, 0.4, 980 * pitch, 0.28, now + 0.2);
      playTone(ctx, 110 * pitch, 62 * pitch, 0.38, 'triangle', 0.2, now + 0.18, 0.03);
      playNoiseBurst(ctx, 0.34, 'bandpass', 680 * pitch, 260 * pitch, 2.2, 0.18, now + 0.16);
      break;
    }

    case 'succubus': {
      // 10♣ Succubus: bright demonic tritone whisper-chime · 10♠ Incubus: deeper baritone counterpart
      const pitch = isMaleVariant ? 0.62 : 1;
      playTone(ctx, 523.25 * pitch, 369.99 * pitch, 0.36, isMaleVariant ? 'triangle' : 'sine', 0.2, now, 0.03);
      playTone(ctx, 659.25 * pitch, 466.16 * pitch, 0.4, 'triangle', 0.14, now + 0.05, 0.03);
      playNoiseBurst(ctx, 0.38, 'bandpass', 2200 * pitch, 1400 * pitch, 3.8, 0.12, now + 0.03, 0.05);
      break;
    }

    case 'lich': {
      // Ominous multi-syllable arcane curse (J♣ Feiticeira Lich higher sorceress register, J♠ Grão-Lich deeper baritone)
      const pitch = isFemaleVariant ? 1.36 : isMaleVariant ? 0.88 : 1;
      const syllables = [
        { offset: 0, f1: 246.9 * pitch, f2: 220 * pitch, formant: 920 * pitch, dur: 0.17 },
        { offset: 0.18, f1: 220 * pitch, f2: 196 * pitch, formant: 760 * pitch, dur: 0.17 },
        { offset: 0.36, f1: 185 * pitch, f2: 138.6 * pitch, formant: 620 * pitch, dur: 0.3 },
      ];
      for (const s of syllables) {
        playFilteredTone(ctx, s.f1, s.f2, s.dur, 'sawtooth', 'bandpass', s.formant, 3.2, 0.24, now + s.offset, 0.02);
        playTone(ctx, s.f1 * 0.5, s.f2 * 0.5, s.dur, 'triangle', 0.14, now + s.offset, 0.02);
      }
      playTone(ctx, 554.37 * pitch, 523.25 * pitch, 0.48, 'sine', 0.09, now + 0.1, 0.06);
      break;
    }

    case 'vampire_queen': {
      // Aristocratic mocking laugh (both Q♣ and Q♠ are female Queens; Q♣ slightly brighter, Q♠ slightly darker)
      const pitch = suit === 'clubs' ? 1.05 : suit === 'spades' ? 0.94 : 1;
      const notes = [
        { offset: 0, f: 659.25 * pitch, dur: 0.095 },
        { offset: 0.115, f: 587.33 * pitch, dur: 0.095 },
        { offset: 0.23, f: 523.25 * pitch, dur: 0.1 },
        { offset: 0.345, f: 440.0 * pitch, dur: 0.17 },
      ];
      for (const n of notes) {
        playFilteredTone(ctx, n.f, n.f * 0.94, n.dur, 'triangle', 'bandpass', n.f * 1.9, 2.8, 0.24, now + n.offset, 0.012);
        playTone(ctx, n.f, n.f * 0.95, n.dur * 0.9, 'sine', 0.14, now + n.offset, 0.01);
      }
      break;
    }

    case 'vampire_king': {
      // Imperious baritone royal imprecation (both K♣ and K♠ are male Kings; K♣ sharper iron, K♠ deeper sovereign)
      const pitch = suit === 'clubs' ? 1.06 : suit === 'spades' ? 0.93 : 1;
      const words = [
        { offset: 0, f1: 164.8 * pitch, f2: 185 * pitch, formant: 680 * pitch, dur: 0.16 },
        { offset: 0.17, f1: 185 * pitch, f2: 164.8 * pitch, formant: 760 * pitch, dur: 0.15 },
        { offset: 0.33, f1: 146.8 * pitch, f2: 110.0 * pitch, formant: 540 * pitch, dur: 0.3 },
      ];
      for (const w of words) {
        playFilteredTone(ctx, w.f1, w.f2, w.dur, 'sawtooth', 'bandpass', w.formant, 3.0, 0.26, now + w.offset, 0.02);
        playTone(ctx, w.f1 * 0.5, w.f2 * 0.5, w.dur, 'triangle', 0.16, now + w.offset, 0.02);
      }
      playTone(ctx, 220 * pitch, 218 * pitch, 0.5, 'sine', 0.1, now + 0.05, 0.05);
      break;
    }

    case 'dragon': {
      // Colossal primordial dragon roar + fiery breath swell (neutral — no vocal gender split)
      playFmGrowl(ctx, 118, 56, 24, 58, 0.7, 1100, 0.3, now);
      playTone(ctx, 82, 44, 0.68, 'triangle', 0.22, now, 0.05);
      playNoiseBurst(ctx, 0.68, 'bandpass', 480, 1650, 1.5, 0.22, now + 0.08, 0.1);
      break;
    }
  }
}

/**
 * Unique battle sound per monster archetype, layered with subtle weapon/barehanded strike cue.
 */
export function playMonsterBattleSynth(
  ctx: AudioContext,
  archetype: MonsterArchetype,
  combatMode: CombatMode,
  now: number,
  suit?: MonsterSuit
) {
  const isFemaleVariant = suit === 'clubs';
  const isMaleVariant = suit === 'spades';

  // Subtle player attack onset layer
  if (combatMode === 'weapon') {
    playNoiseBurst(ctx, 0.09, 'highpass', 2400, 1200, 2.5, 0.055, now, 0.005);
    playTone(ctx, 720, 260, 0.09, 'sawtooth', 0.045, now, 0.005);
  } else {
    playTone(ctx, 155, 58, 0.12, 'sine', 0.11, now, 0.006);
    playNoiseBurst(ctx, 0.08, 'lowpass', 480, 160, 1.5, 0.06, now, 0.006);
  }

  const react = now + 0.035;

  switch (archetype) {
    case 'slime':
      playNoiseBurst(ctx, 0.22, 'bandpass', 1250, 340, 3.8, 0.11, react, 0.01);
      playFilteredTone(ctx, 360, 150, 0.18, 'sine', 'bandpass', 520, 5, 0.1, react + 0.03);
      break;
    case 'goblin': {
      const pitch = isFemaleVariant ? 1.18 : isMaleVariant ? 0.88 : 1;
      playFilteredTone(ctx, 980 * pitch, 520 * pitch, 0.14, 'sawtooth', 'bandpass', 1650 * pitch, 4.5, 0.07, react, 0.008);
      playTone(ctx, 640 * pitch, 420 * pitch, 0.1, 'triangle', 0.05, react + 0.07, 0.006);
      break;
    }
    case 'hobgoblin': {
      const pitch = isFemaleVariant ? 1.24 : isMaleVariant ? 0.92 : 1;
      playTone(ctx, 880, 590, 0.11, 'square', 0.045, react, 0.005); // shield iron clank
      playFmGrowl(ctx, 195 * pitch, 110 * pitch, 32, 30, 0.2, 580 * pitch, 0.09, react + 0.03);
      break;
    }
    case 'skeleton': {
      // Brittle bone shatter cascade (5♣ Dama Esqueleto higher/lighter, 5♠ Esqueleto Amaldiçoado deeper)
      const pitch = isFemaleVariant ? 1.2 : isMaleVariant ? 0.88 : 1;
      [0, 0.04, 0.085, 0.135, 0.19].forEach((offset, i) => {
        const f = (1900 - i * 190) * pitch;
        playNoiseBurst(ctx, 0.055, 'bandpass', f, f * 0.7, 9, 0.12, react + offset, 0.003);
      });
      if (isFemaleVariant) {
        playFilteredTone(ctx, 640, 380, 0.18, 'triangle', 'bandpass', 980, 3.5, 0.06, react + 0.02, 0.01);
      }
      break;
    }
    case 'ghoul': {
      // 6♣ Estriga Carniceira sharper screech · 6♠ Carniçal Voraz deeper feral snarl
      const pitch = isFemaleVariant ? 1.28 : isMaleVariant ? 0.86 : 1;
      playNoiseBurst(ctx, 0.2, 'bandpass', 2900 * pitch, 950 * pitch, 4.5, 0.09, react, 0.008);
      playFmGrowl(ctx, 290 * pitch, 130 * pitch, 48, 45, 0.22, 1100 * pitch, 0.075, react + 0.02);
      break;
    }
    case 'ogre': {
      // Heavy club impact + deep bellow (7♣ Ogra higher pitch, 7♠ Ogro deeper)
      const pitch = isFemaleVariant ? 1.22 : isMaleVariant ? 0.94 : 1;
      playTone(ctx, 110 * pitch, 38 * pitch, 0.26, 'sine', 0.16, react, 0.008);
      playFmGrowl(ctx, 108 * pitch, 52 * pitch, 20, 38, 0.34, 420 * pitch, 0.12, react + 0.03);
      break;
    }
    case 'wraith': {
      // Chilling spectral shriek dissipation (8♣ Banshee piercing high, 8♠ Espectro deeper)
      const pitch = isFemaleVariant ? 1.32 : isMaleVariant ? 0.78 : 1;
      playFilteredTone(ctx, 880 * pitch, 340 * pitch, 0.34, 'triangle', 'bandpass', 1100 * pitch, 4, 0.085, react, 0.015);
      playNoiseBurst(ctx, 0.32, 'highpass', 2200 * pitch, 3600 * pitch, 3, 0.06, react, 0.02);
      break;
    }
    case 'troll': {
      // 9♣ Trola higher fierce snarl · 9♠ Troll deeper roar
      const pitch = isFemaleVariant ? 1.24 : isMaleVariant ? 0.92 : 1;
      playNoiseBurst(ctx, 0.24, 'bandpass', 720 * pitch, 220 * pitch, 2.8, 0.1, react, 0.01);
      playFmGrowl(ctx, 125 * pitch, 58 * pitch, 18, 42, 0.32, 460 * pitch, 0.12, react + 0.02);
      break;
    }
    case 'succubus': {
      // Abyssal lash crack + dark hiss (10♠ Incubus deeper than 10♣ Succubus)
      const pitch = isMaleVariant ? 0.62 : 1;
      playNoiseBurst(ctx, 0.12, 'highpass', 3200 * pitch, 1400 * pitch, 3.5, 0.1, react, 0.004);
      playTone(ctx, 622.25 * pitch, 311.13 * pitch, 0.24, 'sawtooth', 0.055, react + 0.03, 0.01);
      break;
    }
    case 'lich': {
      // Crackling dark arcane bolt detonation (J♣ Feiticeira Lich higher, J♠ Grão-Lich deeper)
      const pitch = isFemaleVariant ? 1.36 : isMaleVariant ? 0.88 : 1;
      playNoiseBurst(ctx, 0.26, 'bandpass', 1800 * pitch, 420 * pitch, 3.2, 0.09, react, 0.008);
      playFilteredTone(ctx, 311.13 * pitch, 110 * pitch, 0.3, 'sawtooth', 'bandpass', 740 * pitch, 5.5, 0.095, react, 0.012);
      playTone(ctx, 622.25 * pitch, 440 * pitch, 0.22, 'sine', 0.045, react + 0.04);
      break;
    }
    case 'vampire_queen': {
      // Swift crimson lunge + sharp metallic hiss (both Q♣ and Q♠ are female Queens)
      const pitch = suit === 'clubs' ? 1.05 : suit === 'spades' ? 0.94 : 1;
      playNoiseBurst(ctx, 0.18, 'highpass', 2600 * pitch, 1600 * pitch, 4, 0.085, react, 0.005);
      playFilteredTone(ctx, 740 * pitch, 370 * pitch, 0.22, 'triangle', 'bandpass', 1200 * pitch, 4.5, 0.08, react + 0.02);
      playTone(ctx, 1174.66 * pitch, 880 * pitch, 0.16, 'sine', 0.045, react, 0.006);
      break;
    }
    case 'vampire_king': {
      // Heavy royal broadsword clash + imperious battle cry (both K♣ and K♠ are male Kings)
      const pitch = suit === 'clubs' ? 1.06 : suit === 'spades' ? 0.93 : 1;
      playTone(ctx, 1280, 820, 0.16, 'triangle', 0.065, react, 0.004);
      playTone(ctx, 1920, 1440, 0.14, 'sine', 0.045, react, 0.004);
      playFmGrowl(ctx, 155 * pitch, 86 * pitch, 26, 36, 0.34, 620 * pitch, 0.12, react + 0.03);
      break;
    }
    case 'dragon':
      // Cataclysmic flame shockwave + seismic impact (neutral — no vocal gender split)
      playTone(ctx, 90, 30, 0.38, 'sine', 0.17, react, 0.008);
      playFmGrowl(ctx, 94, 42, 24, 52, 0.44, 720, 0.14, react + 0.02);
      playNoiseBurst(ctx, 0.46, 'bandpass', 950, 260, 1.8, 0.12, react + 0.02, 0.02);
      break;
  }
}

/**
 * Distinct metallic / wooden weapon draw & equip sounds per weapon family.
 */
export function playWeaponEquipSynth(
  ctx: AudioContext,
  family: WeaponSoundFamily,
  now: number
) {
  switch (family) {
    case 'dagger':
      // Fast, crisp high-pitched light blade unsheathe
      playNoiseBurst(ctx, 0.09, 'highpass', 3600, 5200, 4, 0.065, now, 0.006);
      playTone(ctx, 1480, 2240, 0.11, 'sine', 0.055, now + 0.01, 0.006);
      playTone(ctx, 2120, 1780, 0.1, 'triangle', 0.04, now + 0.04, 0.005);
      break;

    case 'short_sword':
      // Agile tempered steel draw
      playNoiseBurst(ctx, 0.13, 'bandpass', 2900, 4200, 3.5, 0.065, now, 0.008);
      playTone(ctx, 980, 1520, 0.14, 'triangle', 0.06, now + 0.015, 0.008);
      playTone(ctx, 1660, 1340, 0.14, 'sine', 0.045, now + 0.05, 0.008);
      break;

    case 'hand_axe':
      // Dense iron head clank + short wooden haft thump
      playTone(ctx, 195, 115, 0.09, 'sine', 0.09, now, 0.006);
      playTone(ctx, 640, 480, 0.14, 'sawtooth', 0.05, now + 0.02, 0.006);
      playTone(ctx, 1120, 920, 0.15, 'triangle', 0.045, now + 0.02, 0.006);
      break;

    case 'battle_axe':
      // Heavy low iron cleave & deep metallic ring
      playTone(ctx, 145, 72, 0.14, 'sine', 0.12, now, 0.008);
      playFilteredTone(ctx, 480, 310, 0.2, 'sawtooth', 'bandpass', 920, 3.5, 0.075, now + 0.02, 0.008);
      playTone(ctx, 840, 680, 0.22, 'triangle', 0.05, now + 0.03, 0.008);
      break;

    case 'longsword':
      // Classic resonant knightly steel unsheathe ("shiiing")
      playNoiseBurst(ctx, 0.18, 'bandpass', 2400, 4400, 4, 0.06, now, 0.012);
      playTone(ctx, 760, 1180, 0.18, 'triangle', 0.065, now + 0.02, 0.01);
      playTone(ctx, 1560, 1480, 0.26, 'sine', 0.05, now + 0.06, 0.01);
      break;

    case 'bastard_sword':
      // Deeper, fuller noble broadsword draw
      playNoiseBurst(ctx, 0.22, 'bandpass', 1900, 3600, 3.5, 0.065, now, 0.015);
      playTone(ctx, 560, 920, 0.22, 'sawtooth', 0.048, now + 0.02, 0.012);
      playTone(ctx, 1180, 1080, 0.3, 'sine', 0.055, now + 0.06, 0.012);
      break;

    case 'halberd':
      // Wooden polearm haft knock + sweeping iron blade shimmer
      playTone(ctx, 210, 110, 0.08, 'triangle', 0.1, now, 0.004);
      playNoiseBurst(ctx, 0.16, 'bandpass', 1800, 3200, 3, 0.065, now + 0.06, 0.01);
      playTone(ctx, 920, 740, 0.24, 'triangle', 0.055, now + 0.07, 0.008);
      playTone(ctx, 1460, 1320, 0.22, 'sine', 0.04, now + 0.08, 0.008);
      break;

    case 'greatsword':
      // Monumental heavy broad-blade draw with sustained iron shimmer
      playNoiseBurst(ctx, 0.28, 'bandpass', 1500, 3400, 3, 0.07, now, 0.02);
      playTone(ctx, 410, 740, 0.26, 'sawtooth', 0.055, now + 0.02, 0.015);
      playTone(ctx, 980, 880, 0.34, 'triangle', 0.06, now + 0.07, 0.015);
      break;

    case 'runeblade':
      // Keen steel draw + radiant arcane golden harmonic chime
      playNoiseBurst(ctx, 0.2, 'highpass', 2600, 4800, 3.5, 0.06, now, 0.01);
      playTone(ctx, 880, 1320, 0.22, 'triangle', 0.06, now + 0.02, 0.01);
      playTone(ctx, 1174.66, 1174.66, 0.38, 'sine', 0.055, now + 0.07, 0.02); // D6
      playTone(ctx, 1760, 1760, 0.42, 'sine', 0.04, now + 0.11, 0.02); // A6
      break;

    case 'club':
      // Heavy hardwood thud (extensible for future club/mace cards)
      playTone(ctx, 150, 62, 0.14, 'sine', 0.14, now, 0.005);
      playNoiseBurst(ctx, 0.09, 'lowpass', 580, 180, 2, 0.08, now, 0.005);
      break;

    case 'spear':
      // Swift air whoosh + sharp spearhead tip ping (extensible for future spear cards)
      playNoiseBurst(ctx, 0.15, 'bandpass', 1200, 2800, 2.5, 0.065, now, 0.015);
      playTone(ctx, 1640, 1420, 0.18, 'sine', 0.05, now + 0.05, 0.006);
      break;
  }
}

/**
 * Potions differentiated cleanly into:
 * - minor (2–4): small glass vial clink & gulp
 * - greater (5–10): celestial ascending bell/harp harmony
 * - wasted (2nd potion in same turn): dull muted glass clink
 */
export function playPotionSynth(
  ctx: AudioContext,
  tier: PotionSoundTier,
  now: number
) {
  if (tier === 'wasted') {
    playTone(ctx, 260, 180, 0.14, 'triangle', 0.055, now, 0.008);
    playTone(ctx, 1120, 880, 0.08, 'sine', 0.025, now, 0.004);
    return;
  }

  if (tier === 'minor') {
    // Little glass vial clink + soft cork pop + light gulp
    playTone(ctx, 2480, 2410, 0.09, 'sine', 0.045, now, 0.004);
    playTone(ctx, 3520, 3440, 0.07, 'sine', 0.03, now + 0.025, 0.004);
    playTone(ctx, 320, 560, 0.08, 'sine', 0.065, now + 0.08, 0.01);
    playTone(ctx, 410, 620, 0.11, 'sine', 0.05, now + 0.15, 0.012);
    return;
  }

  // Greater / Elixir potion: radiant celestial ascending harp & chime chord
  const celestialNotes = [587.33, 739.99, 880.0, 1174.66, 1479.98]; // D5, F#5, A5, D6, F#6
  celestialNotes.forEach((freq, idx) => {
    const start = now + idx * 0.055;
    playTone(ctx, freq, freq * 1.003, 0.42, 'sine', 0.065 - idx * 0.006, start, 0.018);
    playTone(ctx, freq * 2, freq * 2, 0.28, 'triangle', 0.018, start + 0.01, 0.02);
  });
  playNoiseBurst(ctx, 0.38, 'highpass', 3800, 5200, 2, 0.016, now + 0.06, 0.08);
}

/**
 * Fallback synthesis for dungeon room traversal (crossing a door, iron gate latch, stone steps).
 */
export function playRoomTraversalSynth(ctx: AudioContext, variantIndex: number, now: number) {
  const variant = Math.abs(variantIndex) % 3;

  if (variant === 0) {
    // Heavy dungeon door thud + iron latch click
    playTone(ctx, 118, 46, 0.22, 'sine', 0.18, now, 0.008);
    playNoiseBurst(ctx, 0.16, 'lowpass', 420, 140, 1.8, 0.14, now, 0.008);
    playTone(ctx, 980, 620, 0.08, 'triangle', 0.07, now + 0.09, 0.004);
    return;
  }

  if (variant === 1) {
    // Creaking iron hinge + heavy shut
    playFilteredTone(ctx, 320, 460, 0.18, 'sawtooth', 'bandpass', 780, 5.5, 0.09, now, 0.02);
    playTone(ctx, 130, 52, 0.2, 'sine', 0.17, now + 0.15, 0.006);
    playNoiseBurst(ctx, 0.14, 'bandpass', 580, 220, 2.2, 0.12, now + 0.15, 0.006);
    return;
  }

  // Two echoing stone footsteps into the next chamber
  playNoiseBurst(ctx, 0.07, 'bandpass', 620, 280, 2.5, 0.14, now, 0.005);
  playTone(ctx, 140, 65, 0.09, 'sine', 0.12, now, 0.005);
  playNoiseBurst(ctx, 0.08, 'bandpass', 560, 240, 2.5, 0.15, now + 0.14, 0.005);
  playTone(ctx, 128, 58, 0.1, 'sine', 0.13, now + 0.14, 0.005);
}

/**
 * Subtle card hover cues:
 * - potion: soft liquid swirl + glass vial whisper
 * - weapon: quick metallic glint
 * - monster: low tense creature rasp/breath
 */
export function playCardHoverSynth(
  ctx: AudioContext,
  category: 'potion' | 'weapon' | 'monster',
  now: number
) {
  if (category === 'potion') {
    playTone(ctx, 420, 740, 0.065, 'sine', 0.045, now, 0.008);
    playTone(ctx, 640, 960, 0.06, 'sine', 0.032, now + 0.045, 0.008);
    playTone(ctx, 2580, 2420, 0.055, 'sine', 0.018, now + 0.01, 0.005);
    return;
  }

  if (category === 'weapon') {
    playNoiseBurst(ctx, 0.075, 'bandpass', 3200, 4800, 4.5, 0.038, now, 0.006);
    playTone(ctx, 1420, 1860, 0.09, 'triangle', 0.032, now + 0.008, 0.006);
    playTone(ctx, 2640, 2320, 0.085, 'sine', 0.022, now + 0.02, 0.006);
    return;
  }

  // Monster hover: low menacing breath / subtle growl
  playFilteredTone(ctx, 118, 76, 0.14, 'sawtooth', 'bandpass', 280, 2.2, 0.055, now, 0.02);
  playNoiseBurst(ctx, 0.12, 'bandpass', 520, 240, 2.4, 0.035, now + 0.015, 0.02);
}

/**
 * Fallback ~5s fleeing sequence:
 * - 0.0s .. 2.8s: urgent footsteps running through stone corridors + heavy iron door shut
 * - 3.0s .. 5.0s: final 2 seconds of slowing echoing footsteps settling into the next room
 */
export function playFleeSequenceSynth(ctx: AudioContext, now: number) {
  const stepTimes = [
    0.05, 0.34, 0.62, 0.9, 1.18, 1.46, 1.75, 2.05, 2.38,
    3.25, 3.75, 4.32,
  ];

  stepTimes.forEach((offset, idx) => {
    const t = now + offset;
    const isAfterDoor = offset >= 3.0;
    const vol = isAfterDoor ? 0.085 - (idx - 9) * 0.018 : 0.11;
    const pitch = idx % 2 === 0 ? 132 : 114;
    playNoiseBurst(ctx, 0.065, 'bandpass', isAfterDoor ? 460 : 620, 220, 2.4, Math.max(0.03, vol), t, 0.005);
    playTone(ctx, pitch, 54, 0.08, 'sine', Math.max(0.03, vol * 0.9), t, 0.005);
  });

  // Heavy corridor gate slam around 2.8s just before entering the next chamber at 3.0s
  const doorAt = now + 2.78;
  playTone(ctx, 110, 42, 0.28, 'sine', 0.18, doorAt, 0.008);
  playNoiseBurst(ctx, 0.22, 'lowpass', 520, 140, 1.8, 0.14, doorAt, 0.008);
}


