import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Play, Square } from 'lucide-react';
import {
  MONSTER_AUDIO_BY_VALUE,
  POTION_WAV_BY_TIER,
  PotionSoundTier,
  WEAPON_AUDIO_BY_VALUE,
  WeaponSoundFamily,
  getCardWavCandidates,
  getMonsterSuitCanonicalWav,
  getMonsterVocalGender,
  getPotionCanonicalWav,
  getPotionHoverCanonicalWav,
  padPotionValue,
} from '../audio/cardAudioCatalog';
import { PlaybackReport, SoundEffect, soundEngine } from '../audio/soundEngine';
import {
  MONSTER_BLUEPRINTS,
  POTION_BLUEPRINTS,
  WEAPON_BLUEPRINTS,
  buildFullCatalog,
  getSuitSymbol,
} from '../engine/bestiary';
import { PRISONERS_BY_VALUE } from '../engine/narration';

interface SoundRow {
  id: string;
  label: string;
  detail: string;
  url: string;
  onPlay: () => void;
}

interface SoundSection {
  title: string;
  subtitle: string;
  rows: SoundRow[];
}

interface AdminSoundTestPageProps {
  onBackToGame: () => void;
}

export function AdminSoundTestPage({ onBackToGame }: AdminSoundTestPageProps) {
  const [lastReport, setLastReport] = useState<PlaybackReport | null>(null);

  useEffect(() => {
    const unsubscribe = soundEngine.subscribePlayback((report) => {
      setLastReport(report);
    });
    return () => {
      unsubscribe();
      soundEngine.stopLongPreview();
    };
  }, []);

  const sections = useMemo<SoundSection[]>(() => {
    const playWithAudioEnabled = (fn: () => void) => {
      if (!soundEngine.isEnabled()) {
        soundEngine.setEnabled(true);
      }
      fn();
    };

    // 0. Opening, OST, Room Traversal & Dungeon Ambient
    const environmentRows: SoundRow[] = [
      {
        id: 'env-opening',
        label: 'Abertura · Tela Inicial (loop)',
        detail: 'Também detectado em /assets/audio/opening.wav',
        url: '/assets/audio/music/opening.wav',
        onPlay: () => playWithAudioEnabled(() => soundEngine.playOpeningPreview()),
      },
      ...Array.from({ length: 6 }, (_, i) => {
        const index = i + 1;
        const padded = String(index).padStart(2, '0');
        return {
          id: `env-ost-${padded}`,
          label: `Trilha Sonora · ost_${padded}`,
          detail: 'Loop aleatório na masmorra com intervalo curto',
          url: `/assets/audio/music/ost_${padded}.wav`,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playOstPreview(index)),
        };
      }),
      ...Array.from({ length: 6 }, (_, i) => {
        const index = i + 1;
        const padded = String(index).padStart(2, '0');
        return {
          id: `env-room-${padded}`,
          label: `Travessia de Sala · room_${padded}`,
          detail: 'Porta, grade de ferro, fenda — fallback em síntese se ausente',
          url: `/assets/audio/rooms/room_${padded}.wav`,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playSpecificRoomTraversal(index)),
        };
      }),
      ...Array.from({ length: 6 }, (_, i) => {
        const index = i + 1;
        const padded = String(index).padStart(2, '0');
        return {
          id: `env-amb-${padded}`,
          label: `Ambiente da Dungeon · amb_${padded}`,
          detail: 'Chamada aleatória nas salas da masmorra',
          url: `/assets/audio/ambient/amb_${padded}.wav`,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playAmbientPreview(index)),
        };
      }),
    ];

    // 1. Monster sounds duplicated by suit/gender (_c = ♣ / _s = ♠) + shared archetype fallback
    const monsterSuitRows: SoundRow[] = [];
    const monsterFallbackRows: SoundRow[] = [];
    for (const bp of MONSTER_BLUEPRINTS) {
      const profile = MONSTER_AUDIO_BY_VALUE[bp.value];
      if (!profile) continue;

      const suits: Array<{ suit: 'clubs' | 'spades'; symbol: '♣' | '♠'; name: string }> = [
        { suit: 'clubs', symbol: '♣', name: bp.clubs.name.pt },
        { suit: 'spades', symbol: '♠', name: bp.spades.name.pt },
      ];

      for (const { suit, symbol, name } of suits) {
        const isIncubus = profile.archetype === 'succubus' && suit === 'spades';
        const isSuccubus = profile.archetype === 'succubus' && suit === 'clubs';
        const gender = getMonsterVocalGender(bp.value, suit);
        const genderTag =
          gender === 'female'
            ? 'fêmea'
            : gender === 'male'
              ? 'macho'
              : 'neutro (sem gênero vocal)';
        const variantNote = isIncubus
          ? ' · correspondente masculino de succubus_{enter,battle}.wav'
          : isSuccubus
            ? ' · também aceita succubus_{enter,battle}_c.wav'
            : '';

        monsterSuitRows.push({
          id: `monster-${bp.value}-${suit}-enter`,
          label: `${bp.rankLabel}${symbol} (${bp.value}) · ${name} — Entrada`,
          detail: `${profile.entranceLabel.pt} · ${genderTag} · fallback: ${profile.enterWav}${variantNote}`,
          url: getMonsterSuitCanonicalWav(profile.archetype, suit, 'enter'),
          onPlay: () =>
            playWithAudioEnabled(() =>
              soundEngine.playMonsterByValueAndSuit(bp.value, suit, 'enter')
            ),
        });
        monsterSuitRows.push({
          id: `monster-${bp.value}-${suit}-battle`,
          label: `${bp.rankLabel}${symbol} (${bp.value}) · ${name} — Batalha`,
          detail: `Combate · ${genderTag} · fallback: ${profile.battleWav}${variantNote}`,
          url: getMonsterSuitCanonicalWav(profile.archetype, suit, 'battle'),
          onPlay: () =>
            playWithAudioEnabled(() =>
              soundEngine.playMonsterByValueAndSuit(bp.value, suit, 'battle')
            ),
        });
      }

      monsterFallbackRows.push({
        id: `monster-base-enter-${bp.value}`,
        label: `${bp.rankLabel} (${bp.value}) · ${bp.clubs.name.pt} / ${bp.spades.name.pt} — Entrada (Base)`,
        detail: profile.entranceLabel.pt,
        url: profile.enterWav,
        onPlay: () =>
          playWithAudioEnabled(() => soundEngine.playMonsterArchetype(profile.archetype, 'enter')),
      });
      monsterFallbackRows.push({
        id: `monster-base-battle-${bp.value}`,
        label: `${bp.rankLabel} (${bp.value}) · ${bp.clubs.name.pt} / ${bp.spades.name.pt} — Batalha (Base)`,
        detail: 'Combate (fallback compartilhado)',
        url: profile.battleWav,
        onPlay: () =>
          playWithAudioEnabled(() => soundEngine.playMonsterArchetype(profile.archetype, 'battle')),
      });
    }

    // 2. Weapons (2..10 + extra club & spear)
    const weaponRows: SoundRow[] = WEAPON_BLUEPRINTS.map((bp) => {
      const profile = WEAPON_AUDIO_BY_VALUE[bp.value];
      return {
        id: `weapon-${bp.value}`,
        label: `${bp.value}♦ · ${bp.name.pt}`,
        detail: bp.subtitle.pt,
        url: profile.wavPath,
        onPlay: () => playWithAudioEnabled(() => soundEngine.playWeaponFamily(profile.family)),
      };
    });

    const extraWeapons: { family: WeaponSoundFamily; label: string; detail: string }[] = [
      { family: 'club', label: 'Extra · Porrete / Clava', detail: 'Família adicional' },
      { family: 'spear', label: 'Extra · Lança', detail: 'Família adicional' },
    ];
    for (const extra of extraWeapons) {
      weaponRows.push({
        id: `weapon-extra-${extra.family}`,
        label: extra.label,
        detail: extra.detail,
        url: `/assets/audio/weapons/${extra.family}.wav`,
        onPlay: () => playWithAudioEnabled(() => soundEngine.playWeaponFamily(extra.family)),
      });
    }

    // 3. Potions (01–03 minor, 04–05 greater, 06–10 individualized + hovers)
    const potionDefs: { tier: PotionSoundTier; label: string; detail: string }[] = [
      { tier: 'minor', label: '01♥–03♥ · Poções Menores (fallback)', detail: 'Vidrinho menor (2♥–3♥)' },
      { tier: 'greater', label: '04♥–05♥ · Poções Maiores (e fallback 06–10)', detail: 'Poção maior (4♥–5♥)' },
      {
        tier: 'wasted',
        label: 'Poção Desperdiçada',
        detail: '2ª poção no turno ou tomada com 20 HP (+0 HP)',
      },
    ];
    const individualPrisonerPotionRows: SoundRow[] = POTION_BLUEPRINTS.filter((bp) => bp.value >= 6).map(
      (bp) => {
        const prisoner = PRISONERS_BY_VALUE[bp.value];
        const padded = padPotionValue(bp.value);
        return {
          id: `potion-${padded}`,
          label: `${bp.value}♥ · ${prisoner?.title.pt ?? bp.name.pt} (${bp.name.pt})`,
          detail: `Som individualizado · fallback: ${POTION_WAV_BY_TIER.greater}`,
          url: getPotionCanonicalWav(bp.value),
          onPlay: () => playWithAudioEnabled(() => soundEngine.playPotionByValue(bp.value, false)),
        };
      }
    );
    const potionHoverRows: SoundRow[] = [
      {
        id: 'potion-hover-base',
        label: 'Hover · Poções 01♥–05♥ (potion_hover)',
        detail: 'Também aceita /assets/audio/sfx/potion_hover.wav ou hover_potion.wav',
        url: getPotionHoverCanonicalWav(2),
        onPlay: () => playWithAudioEnabled(() => soundEngine.playPotionHoverByValue(2)),
      },
      ...POTION_BLUEPRINTS.filter((bp) => bp.value >= 6).map((bp) => {
        const prisoner = PRISONERS_BY_VALUE[bp.value];
        const padded = padPotionValue(bp.value);
        return {
          id: `potion-hover-${padded}`,
          label: `Hover · ${bp.value}♥ ${prisoner?.title.pt ?? bp.name.pt} (${padded}_hover)`,
          detail: `Fallback: /assets/audio/potions/potion_hover.wav`,
          url: getPotionHoverCanonicalWav(bp.value),
          onPlay: () => playWithAudioEnabled(() => soundEngine.playPotionHoverByValue(bp.value)),
        };
      }),
    ];
    const potionRows: SoundRow[] = [
      ...potionDefs.map((p) => ({
        id: `potion-${p.tier}`,
        label: p.label,
        detail: p.detail,
        url: POTION_WAV_BY_TIER[p.tier],
        onPlay: () => playWithAudioEnabled(() => soundEngine.playPotionTier(p.tier)),
      })),
      ...individualPrisonerPotionRows,
      ...potionHoverRows,
    ];

    // 4. General table SFX & Card Hover
    const sfxDefs: { effect: SoundEffect; label: string; detail: string }[] = [
      { effect: 'deal', label: 'Distribuir Cartas', detail: 'Nova sala' },
      {
        effect: 'flee',
        label: 'Fugir da Sala (aleatório)',
        detail: '~5s · randomiza entre flee e flee_01..flee_10 (se existirem)',
      },
      { effect: 'victory', label: 'Vitória', detail: 'Masmorra conquistada' },
      { effect: 'defeat', label: 'Derrota', detail: 'HP chegou a zero' },
    ];
    const fleeVariantRows: SoundRow[] = Array.from({ length: 10 }, (_, i) => {
      const index = i + 1;
      const padded = String(index).padStart(2, '0');
      return {
        id: `sfx-flee-${padded}`,
        label: `Fuga · flee_${padded}`,
        detail: 'Variante opcional de fuga randomizada com flee.wav',
        url: `/assets/audio/sfx/flee_${padded}.wav`,
        onPlay: () => playWithAudioEnabled(() => soundEngine.playSpecificFleeSound(index)),
      };
    });
    const sfxRows: SoundRow[] = [
      ...sfxDefs.map((s) => ({
        id: `sfx-${s.effect}`,
        label: s.label,
        detail: s.detail,
        url: `/assets/audio/sfx/${s.effect}.wav`,
        onPlay: () =>
          playWithAudioEnabled(() =>
            s.effect === 'flee' ? soundEngine.playFleeSequence() : soundEngine.play(s.effect)
          ),
      })),
      ...fleeVariantRows,
      {
        id: 'sfx-hover-potion',
        label: 'Hover · Poções 01–05 (potion_hover)',
        detail: 'Som de líquido ao passar sobre poção (fallback: sfx/hover_potion.wav)',
        url: '/assets/audio/potions/potion_hover.wav',
        onPlay: () => playWithAudioEnabled(() => soundEngine.playHoverCategory('potion')),
      },
      {
        id: 'sfx-hover-weapon',
        label: 'Hover · Armas',
        detail: 'Som metálico ao passar sobre arma',
        url: '/assets/audio/sfx/hover_weapon.wav',
        onPlay: () => playWithAudioEnabled(() => soundEngine.playHoverCategory('weapon')),
      },
      {
        id: 'sfx-hover-monster',
        label: 'Hover · Monstros',
        detail: 'Som de criatura ao passar sobre monstro',
        url: '/assets/audio/sfx/hover_monster.wav',
        onPlay: () => playWithAudioEnabled(() => soundEngine.playHoverCategory('monster')),
      },
    ];

    // 5. Individual per-card overrides (44 cards)
    const catalog = buildFullCatalog();
    const cardOverrideRows: SoundRow[] = [];
    for (const card of catalog) {
      const suit = getSuitSymbol(card.suit);
      if (card.category === 'monster') {
        const [enterUrl] = getCardWavCandidates(card, 'enter');
        const [battleUrl] = getCardWavCandidates(card, 'battle');
        cardOverrideRows.push({
          id: `card-${card.id}-enter`,
          label: `${card.rankLabel}${suit} · ${card.name.pt} — Entrada`,
          detail: card.id,
          url: enterUrl,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playMonsterEntranceCard(card)),
        });
        cardOverrideRows.push({
          id: `card-${card.id}-battle`,
          label: `${card.rankLabel}${suit} · ${card.name.pt} — Batalha`,
          detail: card.id,
          url: battleUrl,
          onPlay: () =>
            playWithAudioEnabled(() => soundEngine.playMonsterBattleCard(card, 'weapon')),
        });
      } else if (card.category === 'weapon') {
        const [equipUrl] = getCardWavCandidates(card, 'equip');
        cardOverrideRows.push({
          id: `card-${card.id}`,
          label: `${card.rankLabel}${suit} · ${card.name.pt}`,
          detail: card.id,
          url: equipUrl,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playWeaponCard(card)),
        });
      } else {
        const [drinkUrl] = getCardWavCandidates(card, 'drink');
        cardOverrideRows.push({
          id: `card-${card.id}`,
          label: `${card.rankLabel}${suit} · ${card.name.pt}`,
          detail: card.id,
          url: drinkUrl,
          onPlay: () => playWithAudioEnabled(() => soundEngine.playPotionCard(card, false)),
        });
      }
    }

    return [
      {
        title: '0. Abertura, Trilha Sonora, Travessia e Ambiente',
        subtitle: '19 entradas (aceita mais números ost_07+, room_07+, amb_07+ no manifesto ou pasta)',
        rows: environmentRows,
      },
      {
        title: '1A. Monstros por Naipe / Gênero (♣ _c e ♠ _s)',
        subtitle:
          '52 entradas · 3–9 e J (♣ fêmea / ♠ macho), 10 (Súcubo / Íncubo), Q (2 rainhas), K (2 reis), 2 e A (neutros)',
        rows: monsterSuitRows,
      },
      {
        title: '1B. Monstros por Arquétipo Base (Fallback Compartilhado)',
        subtitle: '26 entradas · usados automaticamente se o arquivo _c ou _s não existir',
        rows: monsterFallbackRows,
      },
      {
        title: '2. Armas (♦ 2–10 + Famílias Extras)',
        subtitle: '11 entradas · som ao equipar cada arma',
        rows: weaponRows,
      },
      {
        title: '3. Poções e Prisioneiros (♥ 2–10)',
        subtitle: `${potionRows.length} entradas · 01–03 minor, 04–05 greater, 06–10 individuais e hovers`,
        rows: potionRows,
      },
      {
        title: '4. Efeitos Gerais da Mesa e Hover',
        subtitle: `${sfxRows.length} entradas · eventos globais, variantes de fuga (flee / flee_01..10) e hovers`,
        rows: sfxRows,
      },
      {
        title: '5. Sobrescrita Individual por Carta (44 cartas)',
        subtitle: '70 entradas · prioridade máxima caso exista o arquivo específico da carta',
        rows: cardOverrideRows,
      },
    ];
  }, []);

  return (
    <div className="dungeon-table-bg min-h-screen text-[#ebe3d2]">
      <header className="w-full border-b border-[#eae2d0]/12 bg-[#0d0f11]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <h1 className="font-display text-lg font-bold tracking-[0.1em] text-[#f6efe0] sm:text-xl whitespace-nowrap shrink-0">
              Teste de som
            </h1>
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => soundEngine.stopLongPreview()}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#eae2d0]/20 bg-[#181b1f] px-3 py-1.5 text-xs font-medium text-[#d8cfc0] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Parar áudio</span>
            </button>
            <a
              href="/assets/audio/manifest.json"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#e0bd72] underline decoration-[#c89b3c]/40 underline-offset-3 hover:text-[#f6efe0] whitespace-nowrap shrink-0"
            >
              <span>manifest.json</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                soundEngine.stopLongPreview();
                onBackToGame();
              }}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#eae2d0]/20 bg-[#181b1f] px-3.5 py-1.5 text-xs font-medium text-[#e7decb] transition-colors hover:border-[#c89b3c]/60 hover:text-[#f6efe0] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao jogo</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] space-y-10 px-4 py-8 sm:px-6">
        <div className="space-y-2 border-b border-[#eae2d0]/12 pb-5">
          <p className="text-sm leading-relaxed text-[#cfc6b4]">
            Lista completa de todos os sons previstos no jogo com suas respectivas URLs locais em{' '}
            <code className="font-mono-num text-[#e0bd72]">/assets/audio/</code> (aceita{' '}
            <code className="font-mono-num text-[#e0bd72]">.wav</code>,{' '}
            <code className="font-mono-num text-[#e0bd72]">.mp3</code>,{' '}
            <code className="font-mono-num text-[#e0bd72]">.ogg</code> e{' '}
            <code className="font-mono-num text-[#e0bd72]">.flac</code>). Clique no link para abrir
            o arquivo diretamente ou em <strong className="text-[#f6efe0]">Play</strong> para
            reproduzir pelo motor de áudio.
          </p>
          {lastReport && (
            <p className="font-mono-num text-xs text-[#e0bd72]">
              {lastReport.source === 'synth'
                ? `Último Play: síntese Web Audio (nenhum arquivo local encontrado em ${lastReport.candidates[0]})`
                : lastReport.source === 'missing'
                  ? `Último Play: arquivo local não encontrado em ${lastReport.candidates[0]}`
                  : `Último Play: arquivo local (${lastReport.source === 'file_webaudio' ? 'Web Audio' : 'HTML Audio'}) → ${lastReport.url}`}
            </p>
          )}
        </div>

        {sections.map((section) => (
          <section key={section.title} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#eae2d0]/10 pb-2">
              <h2 className="font-display text-base font-bold text-[#e0bd72] sm:text-lg">
                {section.title}
              </h2>
              <span className="text-xs text-[#9c9282]">{section.subtitle}</span>
            </div>

            <div className="overflow-x-auto rounded-[6px] border border-[#eae2d0]/10 bg-[#16191d]/90">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#eae2d0]/10 text-[11px] text-[#9c9282]">
                    <th className="px-4 py-2.5 font-medium">Som</th>
                    <th className="px-4 py-2.5 font-medium">URL</th>
                    <th className="px-4 py-2.5 text-right font-medium">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eae2d0]/8">
                  {section.rows.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-[#1e2228]/70"
                    >
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-[#ebe3d2]">{row.label}</div>
                        <div className="text-[11px] text-[#968c7c]">{row.detail}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono-num text-xs text-[#e0bd72] underline decoration-[#c89b3c]/35 underline-offset-2 transition-colors hover:text-[#f8f2e5]"
                        >
                          {row.url}
                        </a>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={row.onPlay}
                          className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#c89b3c]/50 bg-[#1e2228] px-3 py-1.5 text-xs font-semibold text-[#f3ead8] transition-colors hover:border-[#c89b3c] hover:bg-[#c89b3c] hover:text-[#14110e] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Play</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
