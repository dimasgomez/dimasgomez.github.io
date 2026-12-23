import { Language } from '../engine/types';

export interface Translations {
  title: string;
  subtitle: string;
  tagline: string;
  navRules: string;
  navBestiary: string;
  navArsenal: string;
  navArsenalLockedHint: string;
  navAbout: string;
  navSettings: string;
  navSoundOn: string;
  navSoundOff: string;
  navMusicOn: string;
  navMusicOff: string;
  navCardArt: string;
  artModeSvg: string;
  artModeIlustra: string;
  artModeFoto: string;
  navCardTheme: string;
  themeNight: string;
  themeDay: string;
  navFooterCards: string;
  navPerimeterRetract: string;
  settingsFleeRetractLabel: string;
  settingsFleeRetractDesc: string;
  settingsMoonRetractLabel: string;
  settingsMoonRetractDesc: string;
  settingsPerimeterRetractDesc: string;
  settingsFooterCardsDesc: string;
  muteLabel: string;
  mutedLabel: string;
  muteTooltip: string;
  unmuteTooltip: string;
  navMenu: string;
  navHome: string;
  navLanguage: string;
  newRun: string;
  startRun: string;
  headphonesHint: string;
  playAgain: string;
  restartShortcutHint: string;
  close: string;
  dungeon: string;
  room: string;
  discard: string;
  cardsLeft: string;
  turn: string;
  cardsToPlay: string;
  finalRoomNote: string;
  flee: string;
  fleeing: string;
  fleeActionAlt: string;
  barehandedActionAlt: string;
  retractActionAlt: string;
  fleeBlockedConsecutive: string;
  fleeBlockedMidTurn: string;
  fleeBlockedEmpty: string;
  fleeHint: string;
  hpLabel: string;
  forecastIdle: string;
  forecastLethal: string;
  forecastNoDamage: string;
  forecastDamage: string;
  forecastHeal: string;
  forecastFullHp: string;
  forecastPotionWasted: string;
  forecastEquipWeapon: string;
  forecastReplaceWeapon: string;
  combatModeWeapon: string;
  combatModeBarehanded: string;
  combatOneCardHint: string;
  combatSwitchToBarehandedHint: string;
  combatSwitchToArmedHint: string;
  weaponBlockedRule: string;
  weaponUnarmed: string;
  weaponEquipped: string;
  weaponCeilingAny: string;
  weaponCeilingBelow: string;
  slainByWeapon: string;
  noSlainYet: string;
  potionUsedTag: string;
  tapAgainConfirm: string;
  confirmAction: string;
  bestScore: string;
  victoryTitle: string;
  victorySubtitle: string;
  defeatTitle: string;
  defeatSubtitle: string;
  finalScore: string;
  remainingLife: string;
  potionBonusLabel: string;
  remainingMonstersLabel: string;
  monstersDefeatedLabel: string;
  roomsClearedLabel: string;
  rulesModalTitle: string;
  rulesTabSummary: string;
  rulesTabOriginal: string;
  rulesOriginalMdLink: string;
  rulesOriginalPdfLink: string;
  rulesLoadingOriginal: string;
  bestiaryModalTitle: string;
  bestiaryIntro: string;
  audioEntrance: string;
  audioBattle: string;
  arsenalModalTitle: string;
  arsenalIntro: string;
  arsenalTabAll: string;
  arsenalTabPotions: string;
  arsenalTabWeapons: string;
  arsenalPotionsCorridorTitle: string;
  arsenalPotionsCorridorDesc: string;
  arsenalPotionsCaptivesTitle: string;
  arsenalPotionsCaptivesDesc: string;
  arsenalWeaponsEarlyTitle: string;
  arsenalWeaponsEarlyDesc: string;
  arsenalWeaponsDeepTitle: string;
  arsenalWeaponsDeepDesc: string;
  arsenalPowerLabel: string;
  arsenalUnscathedPrefix: string;
  arsenalUnscathedSuffix: string;
  arsenalAudioDrink: string;
  arsenalAudioRescue: string;
  arsenalAudioHover: string;
  arsenalAudioWasted: string;
  arsenalAudioEquip: string;
  arsenalAudioWeaponHover: string;
  arsenalUnlockedNotice: string;
  arsenalOpenUnlockedAction: string;
  aboutModalTitle: string;
  aboutIntro: string;
  aboutBasedUpon: string;
  aboutCreditsHeading: string;
  aboutOtherVersionsHeading: string;
  aboutVersionBenjaminNote: string;
  aboutVersionDescentNote: string;
  aboutLinksHeading: string;
  aboutRepoLabel: string;
  aboutOriginalPdfLabel: string;
  aboutOriginalMdLabel: string;
  settingsModalTitle: string;
  settingsEmptyNote: string;
  suitClubsDesc: string;
  suitSpadesDesc: string;
  suitDiamondsDesc: string;
  suitHeartsDesc: string;
  recentChronicle: string;
  noChronicleYet: string;
  logFled: string;
  logEquipped: string;
  logHealed: string;
  logPotionWasted: string;
  logSlainWeapon: string;
  logSlainBarehanded: string;
  rulesSections: {
    heading: string;
    body: string;
  }[];
  keyboardHints: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  pt: {
    title: 'Penumbra',
    subtitle: 'Calabouço em Cartas',
    tagline:
      'Fortemente inspirado em Scoundrel (Gage & Bieg, 2011), Penumbra é um _dungeon crawler_ de arrepiar!',
    navRules: 'Regras',
    navBestiary: 'Bestiário',
    navArsenal: 'Poções & Armas',
    navArsenalLockedHint: 'Finalize uma partida para liberar',
    navAbout: 'Sobre',
    navSettings: 'Configurações',
    navSoundOn: 'Som ligado',
    navSoundOff: 'Som mudo',
    navMusicOn: 'Música ligada',
    navMusicOff: 'Música muda',
    navCardArt: 'Estilo das cartas',
    artModeSvg: 'Vetor',
    artModeIlustra: 'Ilustração',
    artModeFoto: 'Fotografia',
    navCardTheme: 'Tema das cartas',
    themeNight: 'Modo Noturno 🌙',
    themeDay: 'Modo Diurno ☀️',
    navFooterCards: 'Listar cartas no rodapé',
    navPerimeterRetract: 'Recolher nos cantos da tela',
    settingsFleeRetractLabel: 'Recolher no botão (F)ugir',
    settingsFleeRetractDesc:
      'Oculta as cartas momentaneamente ao passar o mouse ou selecionar o botão (F)ugir com o teclado.',
    settingsMoonRetractLabel: 'Ativar botão da lua cheia 🌕️',
    settingsMoonRetractDesc:
      'Exibe o botão clássico (R)ecolher no canto superior direito, ao lado do ícone de som.',
    settingsPerimeterRetractDesc:
      'Oculta as cartas ao encostar o cursor nos extremos da tela.',
    settingsFooterCardsDesc:
      'Exibe a lista de cartas restantes no rodapé da tela durante a partida.',
    muteLabel: 'Mute',
    mutedLabel: 'Mudo',
    muteTooltip: 'Silenciar som e música',
    unmuteTooltip: 'Reativar som e música',
    navMenu: 'Menu',
    navHome: 'Tela Inicial',
    navLanguage: 'Idioma',
    newRun: 'Nova Partida',
    startRun: 'Entrar na Masmorra',
    headphonesHint: 'Para maior imersão, use fones de ouvido 🎧️',
    playAgain: 'Jogar Novamente',
    restartShortcutHint: 'Enter / Espaço',
    close: 'Fechar',
    dungeon: 'Masmorra',
    room: 'A Sala',
    discard: 'Descarte',
    cardsLeft: 'cartas',
    turn: 'Sala',
    cardsToPlay: 'restantes na sala',
    finalRoomNote: 'Sala final — limpe todas as cartas',
    flee: 'Fugir',
    fleeing: 'Fugindo...',
    fleeActionAlt: '(F)ugir <Enter>',
    barehandedActionAlt: 'Lutar (D)esarmado (0)',
    retractActionAlt: '(R)ecolher',
    fleeBlockedConsecutive: 'Proibido fugir de duas salas seguidas',
    fleeBlockedMidTurn: 'Só é possível fugir antes de enfrentar cartas da sala',
    fleeBlockedEmpty: 'A masmorra acabou — não há para onde fugir',
    fleeHint: 'Envia as 4 cartas ao fundo da masmorra (teclas C ou F)',
    hpLabel: 'HP',
    forecastIdle: 'Use ←/→ + Enter ou passe sobre uma carta',
    forecastLethal: 'Golpe fatal',
    forecastNoDamage: 'Sem dano',
    forecastDamage: 'dano',
    forecastHeal: 'cura',
    forecastFullHp: 'Vida cheia (20 HP) · desperdiçada (+0 HP)',
    forecastPotionWasted: '2ª poção · desperdiçada (+0 HP)',
    forecastEquipWeapon: 'Equipa arma (valor',
    forecastReplaceWeapon: 'Substitui atual',
    combatModeWeapon: 'Armado',
    combatModeBarehanded: 'Porrada!',
    combatOneCardHint: '1 carta',
    combatSwitchToBarehandedHint: 'Usar Porrada! (teclas D ou B)',
    combatSwitchToArmedHint: 'Voltar p/ Armado (teclas D ou B)',
    weaponBlockedRule: 'Bloqueada: alvo <',
    weaponUnarmed: 'Desarmado',
    weaponEquipped: 'Arma',
    weaponCeilingAny: 'Qualquer alvo',
    weaponCeilingBelow: 'Alvo <',
    slainByWeapon: 'Abatidos',
    noSlainYet: 'Nenhum monstro abatido',
    potionUsedTag: 'Poção usada neste turno',
    tapAgainConfirm: 'Toque novamente ou confirme abaixo',
    confirmAction: 'Confirmar',
    bestScore: 'Recorde',
    victoryTitle: 'Masmorra Conquistada',
    victorySubtitle: 'Você sobreviveu até o coração do abismo e emergiu com vida.',
    defeatTitle: 'Caído na Escuridão',
    defeatSubtitle: 'Sua vitalidade chegou a zero antes de vencer todos os horrores da masmorra.',
    finalScore: 'Pontuação Oficial',
    remainingLife: 'Vida restante (HP)',
    potionBonusLabel: 'Bônus de poção final (20 HP)',
    remainingMonstersLabel: 'Monstros restantes na masmorra',
    monstersDefeatedLabel: 'Monstros abatidos',
    roomsClearedLabel: 'Salas superadas',
    rulesModalTitle: 'Regras de Penumbra (Scoundrel)',
    rulesTabSummary: 'Resumo',
    rulesTabOriginal: 'Formato Original',
    rulesOriginalMdLink: 'Baixe a minha versão (.md) ⬇️',
    rulesOriginalPdfLink: 'Documento original (.pdf)',
    rulesLoadingOriginal: 'Carregando regras originais...',
    bestiaryModalTitle: 'Bestiário & Hierarquia da Masmorra',
    bestiaryIntro:
      'As 26 cartas pretas representam quatro estratos de profundidade. Em geral, Paus (♣) indica força bruta; Espadas (♠) representam magia, sombra e sangue.',
    audioEntrance: 'Intro',
    audioBattle: 'Estertor',
    arsenalModalTitle: 'Poções & Armas da Masmorra',
    arsenalIntro:
      'As 18 cartas vermelhas sustentam sua descida: Copas (♥) restauram a vida e revelam prisioneiros nas profundezas; Ouros (♦) forjam o aço contra os horrores — sob a regra de degradação estrita.',
    arsenalTabAll: 'Tudo (18)',
    arsenalTabPotions: 'Poções ♥ (9)',
    arsenalTabWeapons: 'Armas ♦ (9)',
    arsenalPotionsCorridorTitle: 'Poções — Alquimia dos Corredores',
    arsenalPotionsCorridorDesc:
      'Frascos e tônicos encontrados nas salas superiores. Apenas a primeira poção bebida em cada turno restaura vida (até o teto de 20 HP); qualquer segunda dose no mesmo turno é descartada sem efeito.',
    arsenalPotionsCaptivesTitle: 'Poções — Prisioneiros & Elixires das Profundezas',
    arsenalPotionsCaptivesDesc:
      'De 6♥ a 10♥, cada carta representa um prisioneiro resgatado que recompensa o aventureiro com um elixir raro — e deixa uma despedida irônica caso você tombe na masmorra.',
    arsenalWeaponsEarlyTitle: 'Armas — Ferro dos Umbrais & Catacumbas',
    arsenalWeaponsEarlyDesc:
      'Armas leves e de ferro forjado para os primeiros andares. Equipar uma nova arma descarta a anterior e sua pilha de abatidos; após cada abate, só ataca monstros de valor estritamente menor (<).',
    arsenalWeaponsDeepTitle: 'Armas — Aço Nobre & Relíquias do Abismo',
    arsenalWeaponsDeepDesc:
      'Forjadas para o Abismo Subterrâneo e a Corte de Sangue. A Lâmina Rúnica (10♦) marca o teto do aço mortal — acima dela (J–A), toda vitória exige sangrar.',
    arsenalPowerLabel: 'Poder',
    arsenalUnscathedPrefix: 'Abate até',
    arsenalUnscathedSuffix: 'sem dano',
    arsenalAudioDrink: 'Beber',
    arsenalAudioRescue: 'Resgatar',
    arsenalAudioHover: 'Hover',
    arsenalAudioWasted: '2ª Poção (Desperdiçada)',
    arsenalAudioEquip: 'Equipar',
    arsenalAudioWeaponHover: 'Brilho metálico (Hover)',
    arsenalUnlockedNotice: 'Novo item liberado no menu:',
    arsenalOpenUnlockedAction: 'Abrir Poções & Armas',
    aboutModalTitle: 'Sobre',
    aboutIntro:
      'Penumbra é minha incursão no Scoundrel, um labirinto a mais nesse mundo!',
    aboutBasedUpon: 'Baseado em Scoundrel, de Zach Gage & Kurt Bieg (2011).',
    aboutCreditsHeading: 'Créditos',
    aboutOtherVersionsHeading: 'Conheçam outras versões',
    aboutVersionBenjaminNote: '(2 poções no mesmo nível)',
    aboutVersionDescentNote: '[clássico pra celular]',
    aboutLinksHeading: 'Arquivos & Referências',
    aboutRepoLabel: 'Repositório no GitHub',
    aboutOriginalPdfLabel: 'Regras originais em .PDF (2011)',
    aboutOriginalMdLabel: 'Baixe a minha versão (.md) ⬇️',
    settingsModalTitle: 'Configurações',
    settingsEmptyNote:
      'Nenhuma configuração disponível ainda. As opções de personalização de regras serão adicionadas em versões futuras.',
    suitClubsDesc: '♣ Paus — Monstros (2–14 · Força Terrena)',
    suitSpadesDesc: '♠ Espadas — Monstros (2–14 · Sombra & Arcano)',
    suitDiamondsDesc: '♦ Ouros — Armas (2–10 · Equipamento Vinculante)',
    suitHeartsDesc: '♥ Copas — Poções de Vida (2–10 · Máx. 1 por turno)',
    recentChronicle: 'Crônica da Descida',
    noChronicleYet: 'Escolha uma carta da sala ou fuja para iniciar a crônica.',
    logFled: 'Fugiu da sala — 4 cartas enviadas ao fundo da masmorra.',
    logEquipped: 'Equipou',
    logHealed: 'Bebeu',
    logPotionWasted: 'Descartou 2ª poção do turno',
    logSlainWeapon: 'Abateu com arma',
    logSlainBarehanded: 'Enfrentou desarmado',
    rulesSections: [
      {
        heading: 'O Baralho (44 Cartas) & Vida',
        body: 'Retiram-se Coringas, Figuras Vermelhas e Ases Vermelhos. Restam 26 Monstros (♣/♠ de 2 a Ás=14), 9 Armas (♦ de 2 a 10) e 9 Poções (♥ de 2 a 10). Você começa com 20 pontos de vida (HP) e nunca ultrapassa 20.',
      },
      {
        heading: 'A Sala & Fuga',
        body: 'Em cada turno, revelam-se cartas do topo da Masmorra até formar uma Sala com 4 cartas. Você pode Fugir recolhendo as 4 cartas para o fundo do baralho, mas nunca em duas salas seguidas e apenas antes de escolher qualquer carta da sala.',
      },
      {
        heading: 'Resolução de 3 Cartas',
        body: 'Ao permanecer na Sala, enfrente 3 das 4 cartas uma por vez. A 4ª carta permanece virada na mesa e compõe a próxima Sala.',
      },
      {
        heading: 'Armas & Degradação Estrita',
        body: 'Armas (♦) são vinculantes: pegar uma nova descarta a anterior e os monstros sobre ela. Ao usar uma arma contra um monstro, você sofre (Monstro − Arma) de dano (mín. 0) e empilha o monstro sobre a arma. A partir daí, a arma só pode abater monstros de valor ESTRITAMENTE MENOR (<) que o último abatido. Você sempre pode optar por lutar com as mãos nuas para preservar sua lâmina.',
      },
      {
        heading: 'Poções de Vida',
        body: 'Apenas uma poção pode curar por turno (até o teto de 20 HP). Uma segunda poção escolhida no mesmo turno é simplesmente descartada sem efeito.',
      },
      {
        heading: 'Fim de Jogo & Pontuação',
        body: 'Derrota (0 HP): sua pontuação é a soma negativa de todos os monstros restantes na Masmorra e na Sala. Vitória (Masmorra limpa): sua pontuação é sua vida restante; se terminar com 20 HP tendo usado uma poção efetiva como última carta, soma-se também o valor dessa poção.',
      },
    ],
    keyboardHints:
      'Teclado: 1–4 cartas · ←/→ escolher · ↑/↓ ações · F / NumEnter fugir · D / 0 desarmado · R recolher · M mudo',
  },
  en: {
    title: 'Penumbra',
    subtitle: 'Dungeon in Cards',
    tagline:
      'Heavily inspired by Scoundrel (Gage & Bieg, 2011), Penumbra is a spine-chilling _dungeon crawler_!',
    navRules: 'Rules',
    navBestiary: 'Bestiary',
    navArsenal: 'Potions & Weapons',
    navArsenalLockedHint: 'Finish a run to unlock',
    navAbout: 'About',
    navSettings: 'Settings',
    navSoundOn: 'Sound on',
    navSoundOff: 'Sound muted',
    navMusicOn: 'Music on',
    navMusicOff: 'Music muted',
    navCardArt: 'Card artwork',
    artModeSvg: 'Vector',
    artModeIlustra: 'Illustration',
    artModeFoto: 'Photography',
    navCardTheme: 'Card theme',
    themeNight: 'Night Mode 🌙',
    themeDay: 'Day Mode ☀️',
    navFooterCards: 'List cards in footer',
    navPerimeterRetract: 'Retract at screen edges',
    settingsFleeRetractLabel: 'Retract on (F)lee button',
    settingsFleeRetractDesc:
      'Momentarily hides room cards when hovering or selecting the (F)lee button with the keyboard.',
    settingsMoonRetractLabel: 'Enable full-moon button 🌕️',
    settingsMoonRetractDesc:
      'Shows the classic (R)etract button in the top-right corner beside the sound icon.',
    settingsPerimeterRetractDesc:
      'Hides room cards when moving the pointer to the outer edges of the screen.',
    settingsFooterCardsDesc:
      'Displays the remaining deck tracker in the footer during gameplay.',
    muteLabel: 'Mute',
    mutedLabel: 'Muted',
    muteTooltip: 'Mute sound and music',
    unmuteTooltip: 'Unmute sound and music',
    navMenu: 'Menu',
    navHome: 'Title Screen',
    navLanguage: 'Language',
    newRun: 'New Run',
    startRun: 'Enter the Dungeon',
    headphonesHint: 'For greater immersion, use headphones 🎧️',
    playAgain: 'Play Again',
    restartShortcutHint: 'Enter / Space',
    close: 'Close',
    dungeon: 'Dungeon',
    room: 'The Room',
    discard: 'Discard',
    cardsLeft: 'cards',
    turn: 'Room',
    cardsToPlay: 'left in room',
    finalRoomNote: 'Final room — clear all remaining cards',
    flee: 'Flee',
    fleeing: 'Fleeing...',
    fleeActionAlt: '(F)lee <Enter>',
    barehandedActionAlt: '(B)rawl (0)',
    retractActionAlt: '(R)etract',
    fleeBlockedConsecutive: 'Cannot flee two rooms in a row',
    fleeBlockedMidTurn: 'Can only flee before resolving any card in this room',
    fleeBlockedEmpty: 'Dungeon deck is empty — nowhere left to flee',
    fleeHint: 'Places all 4 cards at the bottom of the Dungeon (keys F or C)',
    hpLabel: 'HP',
    forecastIdle: 'Use ←/→ + Enter or hover a card',
    forecastLethal: 'Lethal blow',
    forecastNoDamage: 'No damage',
    forecastDamage: 'dmg',
    forecastHeal: 'heal',
    forecastFullHp: 'Full HP (20/20) · wasted (+0 HP)',
    forecastPotionWasted: '2nd potion · wasted (+0 HP)',
    forecastEquipWeapon: 'Equip weapon (power',
    forecastReplaceWeapon: 'Replaces current',
    combatModeWeapon: 'Armed',
    combatModeBarehanded: 'Brawl!',
    combatOneCardHint: '1 card',
    combatSwitchToBarehandedHint: 'Use Brawl! (keys B or D)',
    combatSwitchToArmedHint: 'Switch to Armed (keys B or D)',
    weaponBlockedRule: 'Locked: target <',
    weaponUnarmed: 'Unarmed',
    weaponEquipped: 'Weapon',
    weaponCeilingAny: 'Any target',
    weaponCeilingBelow: 'Target <',
    slainByWeapon: 'Slain',
    noSlainYet: 'No monsters slain yet',
    potionUsedTag: 'Potion used this turn',
    tapAgainConfirm: 'Tap again or confirm below',
    confirmAction: 'Confirm',
    bestScore: 'Best',
    victoryTitle: 'Dungeon Conquered',
    victorySubtitle: 'You endured the heart of the abyss and emerged alive.',
    defeatTitle: 'Fallen in the Dark',
    defeatSubtitle: 'Your health reached zero before clearing the dungeon horrors.',
    finalScore: 'Official Score',
    remainingLife: 'Remaining health (HP)',
    potionBonusLabel: 'Final potion bonus (at 20 HP)',
    remainingMonstersLabel: 'Remaining monsters in dungeon',
    monstersDefeatedLabel: 'Monsters slain',
    roomsClearedLabel: 'Rooms survived',
    rulesModalTitle: 'Penumbra Rules (Scoundrel)',
    rulesTabSummary: 'Summary',
    rulesTabOriginal: 'Original Format',
    rulesOriginalMdLink: 'Download my version (.md) ⬇️',
    rulesOriginalPdfLink: 'Original document (.pdf)',
    rulesLoadingOriginal: 'Loading original rules...',
    bestiaryModalTitle: 'Dungeon Bestiary & Hierarchy',
    bestiaryIntro:
      'The 26 black cards span four depth strata. Clubs (♣) embody brute flesh and horde; Spades (♠) embody shadow, blood, and arcane dread.',
    audioEntrance: 'Entrance',
    audioBattle: 'Battle',
    arsenalModalTitle: 'Dungeon Potions & Weapons',
    arsenalIntro:
      'The 18 red cards sustain your descent: Hearts (♥) restore health and reveal captives in the depths; Diamonds (♦) forge steel against the horrors — bound by strict weapon degradation.',
    arsenalTabAll: 'All (18)',
    arsenalTabPotions: 'Potions ♥ (9)',
    arsenalTabWeapons: 'Weapons ♦ (9)',
    arsenalPotionsCorridorTitle: 'Potions — Corridor Alchemy',
    arsenalPotionsCorridorDesc:
      'Vials and tonics found in the upper chambers. Only the first potion drunk each turn restores HP (capped at 20); any second potion taken in the same turn is discarded with +0 HP.',
    arsenalPotionsCaptivesTitle: 'Potions — Deep Captives & Rare Elixirs',
    arsenalPotionsCaptivesDesc:
      'From 6♥ to 10♥, each card represents a rescued captive rewarding the delver with a potent elixir — and leaving an ironic parting line should you fall in the dungeon.',
    arsenalWeaponsEarlyTitle: 'Weapons — Threshold & Catacomb Iron',
    arsenalWeaponsEarlyDesc:
      'Light blades and forged iron for the upper floors. Equipping a new weapon discards your previous blade and slain stack; after each kill, it can only strike monsters of strictly lower value (<).',
    arsenalWeaponsDeepTitle: 'Weapons — Noble Steel & Abyssal Relics',
    arsenalWeaponsDeepDesc:
      'Forged for the Subterranean Abyss and the Blood Court. The Runeblade (10♦) marks the ceiling of mortal steel — beyond it (J–A), every victory demands blood.',
    arsenalPowerLabel: 'Power',
    arsenalUnscathedPrefix: 'Slays up to',
    arsenalUnscathedSuffix: 'unscathed',
    arsenalAudioDrink: 'Drink',
    arsenalAudioRescue: 'Rescue',
    arsenalAudioHover: 'Hover',
    arsenalAudioWasted: '2nd Potion (Wasted)',
    arsenalAudioEquip: 'Equip',
    arsenalAudioWeaponHover: 'Metallic glint (Hover)',
    arsenalUnlockedNotice: 'Unlocked in menu:',
    arsenalOpenUnlockedAction: 'Open Potions & Weapons',
    aboutModalTitle: 'About',
    aboutIntro:
      'Penumbra is my take on Scoundrel — one more labyrinth in this world!',
    aboutBasedUpon: 'Based on Scoundrel by Zach Gage & Kurt Bieg (2011).',
    aboutCreditsHeading: 'Credits',
    aboutOtherVersionsHeading: 'Also check out these versions',
    aboutVersionBenjaminNote: '(2 potions on the same level)',
    aboutVersionDescentNote: '[mobile classic]',
    aboutLinksHeading: 'Files & References',
    aboutRepoLabel: 'GitHub Repository',
    aboutOriginalPdfLabel: 'Original .PDF Rules (2011)',
    aboutOriginalMdLabel: 'Download my version (.md) ⬇️',
    settingsModalTitle: 'Settings',
    settingsEmptyNote:
      'No settings available yet. Custom rule options will be added in future versions.',
    suitClubsDesc: '♣ Clubs — Monsters (2–14 · Earthly Brute)',
    suitSpadesDesc: '♠ Spades — Monsters (2–14 · Shadow & Arcane)',
    suitDiamondsDesc: '♦ Diamonds — Weapons (2–10 · Binding Gear)',
    suitHeartsDesc: '♥ Hearts — Health Potions (2–10 · Max 1 per turn)',
    recentChronicle: 'Descent Chronicle',
    noChronicleYet: 'Choose a room card or flee to begin your chronicle.',
    logFled: 'Fled the room — 4 cards moved to the bottom of the Dungeon.',
    logEquipped: 'Equipped',
    logHealed: 'Drank',
    logPotionWasted: 'Discarded 2nd potion this turn',
    logSlainWeapon: 'Slain with weapon',
    logSlainBarehanded: 'Fought barehanded',
    rulesSections: [
      {
        heading: 'The 44-Card Deck & Health',
        body: 'Remove all Jokers, Red Face Cards, and Red Aces. The Dungeon holds 26 Monsters (♣/♠ 2 through Ace=14), 9 Weapons (♦ 2–10), and 9 Health Potions (♥ 2–10). Start at 20 HP; health can never exceed 20.',
      },
      {
        heading: 'The Room & Fleeing',
        body: 'Flip cards off the top of the Dungeon until 4 face-up cards form a Room. You may Flee by scooping all 4 cards to the bottom of the Dungeon, but never two Rooms in a row and only before taking any card.',
      },
      {
        heading: 'Facing 3 of 4 Cards',
        body: 'If you stay, resolve 3 of the 4 cards one by one. The remaining 4th card stays face-up as the first card of the next Room.',
      },
      {
        heading: 'Weapons & Strict Degradation',
        body: 'Weapons (♦) are binding: picking one equips it and discards your previous weapon along with its slain stack. Fighting with a weapon deals max(0, Monster − Weapon) damage and stacks the monster onto the weapon. Thereafter, that weapon can ONLY slay monsters of STRICTLY LOWER value (<) than the last monster it slew. You may always choose to fight barehanded to preserve your weapon.',
      },
      {
        heading: 'Health Potions',
        body: 'Only one Health Potion restores HP per turn (capped at 20). Any second potion taken on the same turn is discarded with +0 HP.',
      },
      {
        heading: 'End of Game & Scoring',
        body: 'Defeat (0 HP): subtract the values of all remaining monsters in the Dungeon and Room from 0 for your negative score. Victory (Dungeon cleared): score equals remaining HP, or 20 + potion value if you finish at 20 HP with an effective potion as your final card.',
      },
    ],
    keyboardHints:
      'Keys: 1–4 cards · ←/→ select · ↑/↓ actions · F / NumEnter flee · B / 0 brawl · R retract · M mute',
  },
};
