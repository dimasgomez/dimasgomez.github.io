import { LocalizedText, ScoundrelCard, Stratum, Suit } from './types';

export interface StratumInfo {
  id: Stratum;
  ranks: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const STRATA: StratumInfo[] = [
  {
    id: 1,
    ranks: '2 – 4',
    title: {
      pt: 'Estrato I — Os Umbrais Úmidos',
      en: 'Stratum I — The Damp Thresholds',
    },
    description: {
      pt: 'Zona de transição com a superfície. Baixo dano direto, mas perigosa armadilha de desgaste para armas fortes.',
      en: 'Transition zone near the surface. Low direct damage, yet a dangerous durability trap for strong blades.',
    },
  },
  {
    id: 2,
    ranks: '5 – 7',
    title: {
      pt: 'Estrato II — As Catacumbas Esquecidas',
      en: 'Stratum II — The Forgotten Catacombs',
    },
    description: {
      pt: 'Onde a luz solar não alcança. Criptas de ossos antigos e muralhas de força bruta que exigem aço firme.',
      en: 'Beyond the reach of sunlight. Ancient bone crypts and walls of brute force demanding forged steel.',
    },
  },
  {
    id: 3,
    ranks: '8 – 10',
    title: {
      pt: 'Estrato III — O Abismo Subterrâneo',
      en: 'Stratum III — The Subterranean Abyss',
    },
    description: {
      pt: 'Escuridão absoluta. Terror sobrenatural e o limite exato do que a melhor arma (10) consegue conter sem ferimentos.',
      en: 'Absolute darkness. Supernatural dread and the exact ceiling the finest weapon (10) can fell unscathed.',
    },
  },
  {
    id: 4,
    ranks: 'J – A (11 – 14)',
    title: {
      pt: 'Estrato IV — A Corte de Sangue e o Coração',
      en: 'Stratum IV — The Blood Court & The Heart',
    },
    description: {
      pt: 'A realeza sombria e os dragões primordiais. Mesmo com a melhor arma (10), vencer exige sangrar.',
      en: 'Dark royalty and primordial dragons. Even bearing the finest blade (10), victory demands blood.',
    },
  },
];

interface MonsterBlueprint {
  value: number;
  rankLabel: string;
  stratum: Stratum;
  imagePath: string;
  clubs: { name: LocalizedText; subtitle: LocalizedText; lore: LocalizedText };
  spades: { name: LocalizedText; subtitle: LocalizedText; lore: LocalizedText };
}

export const MONSTER_BLUEPRINTS: MonsterBlueprint[] = [
  {
    value: 2,
    rankLabel: '2',
    stratum: 1,
    imagePath: '/assets/cards/svg_n/monster_slime.svg',
    clubs: {
      name: { pt: 'Geleia Corrosiva', en: 'Corrosive Broodmother' },
      subtitle: { pt: 'Horda Ácida', en: 'Acidic Ooze' },
      lore: {
        pt: 'Fraca contra golpes diretos, mas sua gosma ácida arruína armas preciosas se usada contra ela.',
        en: 'Weak to bare blows, yet her acidic ooze ruins fine steel if you waste a weapon on her.',
      },
    },
    spades: {
      name: { pt: 'Limo das Sombras', en: 'Shadow Slime' },
      subtitle: { pt: 'Lodo Sombrio', en: 'Umbral Ooze' },
      lore: {
        pt: 'Sombra viscosa das frestas úmidas; exige sangue-frio para esmagar com as mãos nuas.',
        en: 'Viscous shade lurking in damp crevices; demands nerve to crush barehanded.',
      },
    },
  },
  {
    value: 3,
    rankLabel: '3',
    stratum: 1,
    imagePath: '/assets/cards/svg_n/monster_goblin.svg',
    clubs: {
      name: { pt: 'Goblina Saqueadora', en: 'Goblin Scavengeress' },
      subtitle: { pt: 'Batedora da Entrada', en: 'Entry Scout' },
      lore: {
        pt: 'Saqueadora ágil escondida nas frestas da entrada, sobrevivendo de restos de expedições.',
        en: 'Nimble scavenger hiding in entrance fissures, living off fallen expeditions.',
      },
    },
    spades: {
      name: { pt: 'Goblin Emboscador', en: 'Ambush Goblin' },
      subtitle: { pt: 'Lâmina Oportunista', en: 'Opportunist Blade' },
      lore: {
        pt: 'Espreita aventureiros distraídos na penumbra para cravar adagas enferrujadas.',
        en: 'Stalks distracted delvers in the gloom with rusted ambush daggers.',
      },
    },
  },
  {
    value: 4,
    rankLabel: '4',
    stratum: 1,
    imagePath: '/assets/cards/svg_n/monster_hobgoblin.svg',
    clubs: {
      name: { pt: 'Hobgoblina Guerreira', en: 'Hobgoblin Shieldmaiden' },
      subtitle: { pt: 'Guarda Tribal', en: 'Tribal Guard' },
      lore: {
        pt: 'Guerreira disciplinada armada com ferro bruto nas primeiras escadarias da masmorra.',
        en: 'Disciplined warrior armed with crude iron along the first stairwells of the dungeon.',
      },
    },
    spades: {
      name: { pt: 'Hobgoblin Sanguinário', en: 'Blood Hobgoblin' },
      subtitle: { pt: 'Sentinela das Trevas', en: 'Dark Sentinel' },
      lore: {
        pt: 'Cobra pedágio de sangue de quem ousa descer para as galerias mais fundas.',
        en: 'Collects a blood toll from any adventurer descending toward the deeper halls.',
      },
    },
  },
  {
    value: 5,
    rankLabel: '5',
    stratum: 2,
    imagePath: '/assets/cards/svg_n/monster_skeleton.svg',
    clubs: {
      name: { pt: 'Dama Esqueleto', en: 'Skeletal Maiden' },
      subtitle: { pt: 'Ossada Errante', en: 'Risen Bones' },
      lore: {
        pt: 'Restos reanimados de uma guerreira que tombou antes de você nas catacumbas.',
        en: 'Reanimated remains of a warrior woman who fell before you inside the catacombs.',
      },
    },
    spades: {
      name: { pt: 'Esqueleto Amaldiçoado', en: 'Cursed Skeleton' },
      subtitle: { pt: 'Legião Morta', en: 'Cursed Legion' },
      lore: {
        pt: 'Fronteira viva entre o mundo mortal e a necromancia que emana do abismo.',
        en: 'The stark border between the living world and the necromancy rising from below.',
      },
    },
  },
  {
    value: 6,
    rankLabel: '6',
    stratum: 2,
    imagePath: '/assets/cards/svg_n/monster_ghoul.svg',
    clubs: {
      name: { pt: 'Estriga Carniceira', en: 'Carrion Striga' },
      subtitle: { pt: 'Predadora Necrófaga', en: 'Grave Huntress' },
      lore: {
        pt: 'Caçadora faminta e deformada pela escuridão que patrulha os túmulos intermediários.',
        en: 'Starved, twisted huntress patrolling the middle tombs in search of fresh prey.',
      },
    },
    spades: {
      name: { pt: 'Carniçal Voraz', en: 'Ravenous Ghoul' },
      subtitle: { pt: 'Garra Faminta', en: 'Ravenous Claw' },
      lore: {
        pt: 'Mais rápido e ardiloso que simples esqueletos, caça silenciosamente entre os sarcófagos.',
        en: 'Swifter and more cunning than skeletons, hunting silently among sarcophagi.',
      },
    },
  },
  {
    value: 7,
    rankLabel: '7',
    stratum: 2,
    imagePath: '/assets/cards/svg_n/monster_ogre.svg',
    clubs: {
      name: { pt: 'Ogra das Pedras', en: 'Stone Ogress' },
      subtitle: { pt: 'Muralha Bruta', en: 'Brute Matriarch' },
      lore: {
        pt: 'Giganta colossal que tomou os salões de pedra abaixo das criptas; exige aço à altura.',
        en: 'Colossal giantess guarding the stone halls beneath the crypts; demands solid steel.',
      },
    },
    spades: {
      name: { pt: 'Ogro do Abismo', en: 'Abyssal Ogre' },
      subtitle: { pt: 'Carcereiro Sombrio', en: 'Shadow Jailer' },
      lore: {
        pt: 'Barreira viva corrompida pelas trevas que sela a descida ao terceiro estrato.',
        en: 'Dark-corrupted living barrier sealing the descent into the third stratum.',
      },
    },
  },
  {
    value: 8,
    rankLabel: '8',
    stratum: 3,
    imagePath: '/assets/cards/svg_n/monster_wraith.svg',
    clubs: {
      name: { pt: 'Banshee das Cinzas', en: 'Ash Banshee' },
      subtitle: { pt: 'Alma Penada', en: 'Wailing Shade' },
      lore: {
        pt: 'Espírito feminino de cinza e frio cujo lamento drena a vitalidade mortal.',
        en: 'Vengeful spirit of ash and frost whose wail drains mortal vitality.',
      },
    },
    spades: {
      name: { pt: 'Espectro Gélido', en: 'Frost Wraith' },
      subtitle: { pt: 'Terror Incorpóreo', en: 'Incorporeal Dread' },
      lore: {
        pt: 'Sem carne frágil, marca o início do terror sobrenatural nas galerias sem luz.',
        en: 'Devoid of fragile flesh, marking the threshold of true supernatural dread.',
      },
    },
  },
  {
    value: 9,
    rankLabel: '9',
    stratum: 3,
    imagePath: '/assets/cards/svg_n/monster_troll.svg',
    clubs: {
      name: { pt: 'Trola das Cavernas', en: 'Cavern Trolless' },
      subtitle: { pt: 'Matriarca Pétrea', en: 'Stone Matriarch' },
      lore: {
        pt: 'Besta ancestral de pele pétrea e regeneração quase imediata nas profundezas.',
        en: 'Ancestral matriarch with iron-hard hide and relentless subterranean regeneration.',
      },
    },
    spades: {
      name: { pt: 'Troll Abissal', en: 'Abyssal Troll' },
      subtitle: { pt: 'Fera das Trevas', en: 'Abyssal Beast' },
      lore: {
        pt: 'Garras capazes de rasgar armaduras; o último grande teste físico antes da Corte.',
        en: 'Armor-rending claws; the final test of raw survival before the Blood Court.',
      },
    },
  },
  {
    value: 10,
    rankLabel: '10',
    stratum: 3,
    imagePath: '/assets/cards/svg_n/monster_succubus.svg',
    clubs: {
      name: { pt: 'Súcubo Guardiã', en: 'Guardian Succubus' },
      subtitle: { pt: 'Porteira da Corte', en: 'Court Gatekeeper' },
      lore: {
        pt: 'Guarda os portões da nobreza sombria — o limite exato do que uma arma 10 vence sem dano.',
        en: 'Guards the gates of dark nobility — the exact limit a 10-weapon can defeat unscathed.',
      },
    },
    spades: {
      name: { pt: 'Íncubo Abissal', en: 'Abyssal Incubus' },
      subtitle: { pt: 'Sentinela Demoníaca', en: 'Demonic Sentinel' },
      lore: {
        pt: 'Entidade demoníaca que testa a mente e o aço no limiar da Corte de Sangue.',
        en: 'Demonic entity testing both will and steel at the threshold of the Blood Court.',
      },
    },
  },
  {
    value: 11,
    rankLabel: 'J',
    stratum: 4,
    imagePath: '/assets/cards/svg_n/monster_lich.svg',
    clubs: {
      name: { pt: 'Feiticeira Lich', en: 'Archlich Matron' },
      subtitle: { pt: 'General da Corte', en: 'Court General' },
      lore: {
        pt: 'Arquimaga morta-viva por trás das hordas de esqueletos e banshees dos andares acima.',
        en: 'Undead archmage commanding the skeleton and banshee legions of the upper floors.',
      },
    },
    spades: {
      name: { pt: 'Grão-Lich Arcano', en: 'Arcane Archlich' },
      subtitle: { pt: 'Grão-Vizir Sombrio', en: 'Dark Grand Vizier' },
      lore: {
        pt: 'Abriu mão da humanidade pela imortalidade; mesmo a melhor arma não evita seu preço em sangue.',
        en: 'Cast aside mortality for arcane eternity; even the finest steel cannot spare you from bleeding.',
      },
    },
  },
  {
    value: 12,
    rankLabel: 'Q',
    stratum: 4,
    imagePath: '/assets/cards/svg_n/monster_vampire_queen.svg',
    clubs: {
      name: { pt: 'Rainha Vampira Carmesim', en: 'Crimson Vampire Queen' },
      subtitle: { pt: 'Matriarca da Corte', en: 'Court Matriarch' },
      lore: {
        pt: 'Aristocrata feroz dos salões de mármore negro, alimentando-se dos sobreviventes.',
        en: 'Fierce aristocrat of the black marble halls, feasting upon those who survive above.',
      },
    },
    spades: {
      name: { pt: 'Rainha Vampira Noturna', en: 'Night Vampire Queen' },
      subtitle: { pt: 'Estrategista Sombria', en: 'Nocturnal Sovereign' },
      lore: {
        pt: 'Veloz e implacável; dano garantido contra qualquer aventureiro que cruzar seu olhar.',
        en: 'Swift and ruthless; guaranteed blood toll against any adventurer who meets her gaze.',
      },
    },
  },
  {
    value: 13,
    rankLabel: 'K',
    stratum: 4,
    imagePath: '/assets/cards/svg_n/monster_vampire_king.svg',
    clubs: {
      name: { pt: 'Rei Vampiro de Ferro', en: 'Iron Vampire King' },
      subtitle: { pt: 'Senhor das Criptas', en: 'Lord of the Crypts' },
      lore: {
        pt: 'Soberano implacável da Corte de Sangue; exige vida alta, aço intacto ou fuga calculada.',
        en: 'Relentless sovereign of the Blood Court; demands high health, fresh steel, or tactical flight.',
      },
    },
    spades: {
      name: { pt: 'Rei Vampiro Soberano', en: 'Sovereign Vampire King' },
      subtitle: { pt: 'Monarca Imortal', en: 'Immortal Monarch' },
      lore: {
        pt: 'Teste extremo de sobrevivência; sua lâmina sombria parte escudos e ossos.',
        en: 'Extreme test of survival; his dark sovereign blade cleaves shields and bone alike.',
      },
    },
  },
  {
    value: 14,
    rankLabel: 'A',
    stratum: 4,
    imagePath: '/assets/cards/svg_n/monster_dragon.svg',
    clubs: {
      name: { pt: 'Dragoa das Cinzas', en: 'Ash Dragoness' },
      subtitle: { pt: 'Mãe Primordial', en: 'Primordial Matriarch' },
      lore: {
        pt: 'Colosso ancestral adormecida sob o núcleo da masmorra, cujo sopro forja cinza eterna.',
        en: 'Ancient wyrm slumbering beneath the dungeon heart, breathing eternal ash.',
      },
    },
    spades: {
      name: { pt: 'Dragão do Abismo', en: 'Abyss Dragon' },
      subtitle: { pt: 'Coração da Masmorra', en: 'Dungeon Heart' },
      lore: {
        pt: 'Acima até da realeza vampírica; seu sono alimenta toda a maldição deste calabouço.',
        en: 'Above even vampiric royalty; his slumber fuels the entire curse of this dungeon.',
      },
    },
  },
];

interface ItemBlueprint {
  value: number;
  name: LocalizedText;
  subtitle: LocalizedText;
  lore: LocalizedText;
  imagePath: string;
}

export const WEAPON_BLUEPRINTS: ItemBlueprint[] = [
  {
    value: 2,
    name: { pt: 'Adaga de Ferro', en: 'Iron Dagger' },
    subtitle: { pt: 'Lâmina Leve', en: 'Light Blade' },
    lore: { pt: 'Pequena mas confiável para deter slimes e goblins.', en: 'Small yet dependable against slimes and goblins.' },
    imagePath: '/assets/cards/svg_n/weapon_dagger.svg',
  },
  {
    value: 3,
    name: { pt: 'Espada Curta', en: 'Short Sword' },
    subtitle: { pt: 'Aço de Batedor', en: 'Scout Steel' },
    lore: { pt: 'Equilibrada para combates rápidos nos umbrais.', en: 'Balanced for swift skirmishes in the thresholds.' },
    imagePath: '/assets/cards/svg_n/weapon_dagger.svg',
  },
  {
    value: 4,
    name: { pt: 'Machado de Mão', en: 'Hand Axe' },
    subtitle: { pt: 'Ferro Forjado', en: 'Forged Iron' },
    lore: { pt: 'Gume pesado capaz de partir ossos e escudos.', en: 'Heavy edge built to splinter bone and wood.' },
    imagePath: '/assets/cards/svg_n/weapon_axe.svg',
  },
  {
    value: 5,
    name: { pt: 'Machado de Guerra', en: 'Battle Axe' },
    subtitle: { pt: 'Lâmina de Ferro', en: 'War Iron' },
    lore: { pt: 'Golpe contundente ideal contra esqueletos e carniçais.', en: 'Crushing strike suited for skeletons and ghouls.' },
    imagePath: '/assets/cards/svg_n/weapon_axe.svg',
  },
  {
    value: 6,
    name: { pt: 'Espada Longa', en: 'Longsword' },
    subtitle: { pt: 'Aço Temperado', en: 'Tempered Steel' },
    lore: { pt: 'A companheira clássica de cavaleiros nas catacumbas.', en: 'Classic knightly companion across the catacombs.' },
    imagePath: '/assets/cards/svg_n/weapon_longsword.svg',
  },
  {
    value: 7,
    name: { pt: 'Espada Bastarda', en: 'Bastard Sword' },
    subtitle: { pt: 'Aço Nobre', en: 'Noble Steel' },
    lore: { pt: 'Capaz de enfrentar ogros sem recuar um passo.', en: 'Heavy enough to face stone ogres head-on.' },
    imagePath: '/assets/cards/svg_n/weapon_longsword.svg',
  },
  {
    value: 8,
    name: { pt: 'Alabarda de Aço', en: 'Steel Halberd' },
    subtitle: { pt: 'Haste Consagrada', en: 'Consecrated Polearm' },
    lore: { pt: 'Alcance e fio para dissipar espectros abissais.', en: 'Reach and keen edge to sever abyssal wraiths.' },
    imagePath: '/assets/cards/svg_n/weapon_halberd.svg',
  },
  {
    value: 9,
    name: { pt: 'Montante Ancestral', en: 'Ancestral Greatsword' },
    subtitle: { pt: 'Lâmina de Campeão', en: 'Champion Blade' },
    lore: { pt: 'Forjada para abater trolls; não desperdice em criaturas fracas.', en: 'Forged to fell trolls; never waste it on weak pests.' },
    imagePath: '/assets/cards/svg_n/weapon_halberd.svg',
  },
  {
    value: 10,
    name: { pt: 'Lâmina Rúnica', en: 'Runeblade' },
    subtitle: { pt: 'Relíquia Suprema', en: 'Supreme Relic' },
    lore: { pt: 'O ápice do aço mortal: enfrenta até súcubos e íncubos sem ferimentos.', en: 'Pinnacle of mortal steel: slays succubi and incubi unscathed.' },
    imagePath: '/assets/cards/svg_n/weapon_runeblade.svg',
  },
];

export const POTION_BLUEPRINTS: ItemBlueprint[] = [
  {
    value: 2,
    name: { pt: 'Frasco de Ervas', en: 'Herbal Vial' },
    subtitle: { pt: 'Cura Menor', en: 'Minor Draft' },
    lore: { pt: 'Infusão amarga que estanca cortes leves.', en: 'Bitter herbal draft to mend shallow wounds.' },
    imagePath: '/assets/cards/svg_n/potion_minor.svg',
  },
  {
    value: 3,
    name: { pt: 'Tintura Rubra', en: 'Crimson Tincture' },
    subtitle: { pt: 'Cura Menor', en: 'Minor Draft' },
    lore: { pt: 'Restaura o fôlego entre salas sombrias.', en: 'Restores breath between dark dungeon chambers.' },
    imagePath: '/assets/cards/svg_n/potion_minor.svg',
  },
  {
    value: 4,
    name: { pt: 'Poção de Cura', en: 'Healing Potion' },
    subtitle: { pt: 'Alquimia Clássica', en: 'Classic Alchemy' },
    lore: { pt: 'Mistura equilibrada dos boticários da superfície.', en: 'Balanced crimson brew from surface apothecaries.' },
    imagePath: '/assets/cards/svg_n/potion_minor.svg',
  },
  {
    value: 5,
    name: { pt: 'Tônico Vital', en: 'Vital Tonic' },
    subtitle: { pt: 'Poção Maior', en: 'Greater Brew' },
    lore: { pt: 'Aquece o sangue contra o frio das catacumbas.', en: 'Warms the blood against the chill of the catacombs.' },
    imagePath: '/assets/cards/svg_n/potion_greater.svg',
  },
  {
    value: 6,
    name: { pt: 'Poção Rubi', en: 'Ruby Draught' },
    subtitle: { pt: 'Poção Maior', en: 'Greater Brew' },
    lore: { pt: 'Destilado denso capaz de fechar feridas profundas.', en: 'Dense distillate able to knit deep battle wounds.' },
    imagePath: '/assets/cards/svg_n/potion_greater.svg',
  },
  {
    value: 7,
    name: { pt: 'Bálsamo Sagrado', en: 'Sacred Balm' },
    subtitle: { pt: 'Poção Maior', en: 'Greater Brew' },
    lore: { pt: 'Consagrado por clérigos antes da descida ao abismo.', en: 'Blessed by clerics prior to the abyssal descent.' },
    imagePath: '/assets/cards/svg_n/potion_greater.svg',
  },
  {
    value: 8,
    name: { pt: 'Elixir Carmesim', en: 'Crimson Elixir' },
    subtitle: { pt: 'Elixir Raro', en: 'Rare Elixir' },
    lore: { pt: 'Alquimia rara de vigor imediato; nunca desperdice numa segunda dose no mesmo turno.', en: 'Rare vitality brew; never waste it as a second potion in one turn.' },
    imagePath: '/assets/cards/svg_n/potion_elixir.svg',
  },
  {
    value: 9,
    name: { pt: 'Sangue de Fênix', en: 'Phoenix Draught' },
    subtitle: { pt: 'Elixir Superior', en: 'Superior Elixir' },
    lore: { pt: 'Restaura quase metade da força vital de um aventureiro.', en: 'Restores nearly half an adventurer’s mortal strength.' },
    imagePath: '/assets/cards/svg_n/potion_elixir.svg',
  },
  {
    value: 10,
    name: { pt: 'Elixir Real', en: 'Royal Elixir' },
    subtitle: { pt: 'Panaceia Suprema', en: 'Supreme Panacea' },
    lore: { pt: 'A mais potente poção do calabouço — bônus épico se usada como última carta com 20 HP.', en: 'The dungeon’s mightiest brew — grants a heroic bonus if taken last at 20 HP.' },
    imagePath: '/assets/cards/svg_n/potion_elixir.svg',
  },
];

export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'clubs':
      return '♣';
    case 'spades':
      return '♠';
    case 'diamonds':
      return '♦';
    case 'hearts':
      return '♥';
  }
}

export function buildFullCatalog(): ScoundrelCard[] {
  const cards: ScoundrelCard[] = [];

  for (const bp of MONSTER_BLUEPRINTS) {
    cards.push({
      id: `clubs-${bp.value}`,
      suit: 'clubs',
      value: bp.value,
      rankLabel: bp.rankLabel,
      category: 'monster',
      stratum: bp.stratum,
      name: bp.clubs.name,
      subtitle: bp.clubs.subtitle,
      lore: bp.clubs.lore,
      imagePath: bp.imagePath,
    });
    cards.push({
      id: `spades-${bp.value}`,
      suit: 'spades',
      value: bp.value,
      rankLabel: bp.rankLabel,
      category: 'monster',
      stratum: bp.stratum,
      name: bp.spades.name,
      subtitle: bp.spades.subtitle,
      lore: bp.spades.lore,
      imagePath: bp.imagePath,
    });
  }

  for (const bp of WEAPON_BLUEPRINTS) {
    cards.push({
      id: `diamonds-${bp.value}`,
      suit: 'diamonds',
      value: bp.value,
      rankLabel: String(bp.value),
      category: 'weapon',
      name: bp.name,
      subtitle: bp.subtitle,
      lore: bp.lore,
      imagePath: bp.imagePath,
    });
  }

  for (const bp of POTION_BLUEPRINTS) {
    cards.push({
      id: `hearts-${bp.value}`,
      suit: 'hearts',
      value: bp.value,
      rankLabel: String(bp.value),
      category: 'potion',
      name: bp.name,
      subtitle: bp.subtitle,
      lore: bp.lore,
      imagePath: bp.imagePath,
    });
  }

  return cards;
}
