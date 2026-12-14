import { GameState, LocalizedText, ScoundrelCard } from './types';

/**
 * Dark-dungeon Street Fighter / Samurai Shodown-style defeat taunts for all 26 monsters
 * (tailored per card ID to reflect each creature's malice, vanity, or dark sensuality).
 */
const DEFEAT_TAUNTS_BY_CARD_ID: Record<string, LocalizedText[]> = {
  // Stratum I — The Damp Thresholds (2–4)
  'clubs-2': [
    {
      pt: 'Seu aço derreteu antes da sua coragem, ratinho. Volte quando tiver um estômago mais forte!',
      en: 'Your steel melted faster than your nerve, little mouse. Come back with a stronger stomach!',
    },
    {
      pt: 'Que delícia... armadura crocante por fora, aventureiro molenga por dentro.',
      en: 'Delicious... crunchy armor on the outside, soft adventurer on the inside.',
    },
  ],
  'spades-2': [
    {
      pt: 'Derrotado por uma poça? As sombras vão rir do seu nome pelos próximos mil anos!',
      en: 'Bested by a puddle? The shadows will laugh at your name for a thousand years!',
    },
    {
      pt: 'Você pisou no escuro... e o escuro engoliu suas botas e o seu orgulho.',
      en: 'You stepped into the dark... and the dark swallowed both your boots and your pride.',
    },
  ],
  'clubs-3': [
    {
      pt: 'Ha! Bela bolsa, belo aço, péssimo senso de sobrevivência. Obrigada pela doação, bonitão!',
      en: 'Ha! Nice purse, nice steel, terrible survival instincts. Thanks for the donation, handsome!',
    },
    {
      pt: 'Você chama isso de guarda? Até um rato cego de masmorra esquiva melhor que você!',
      en: 'You call that a guard? Even a blind dungeon rat dodges better than you!',
    },
  ],
  'spades-3': [
    {
      pt: 'Luta justa é coisa de herói morto! Minhas adagas enferrujadas mandam lembranças.',
      en: 'Fair fights are for dead heroes! My rusted daggers send their regards.',
    },
    {
      pt: 'Olhou pra frente e esqueceu das costas... clássico de amador!',
      en: 'Watched the front, forgot your back... classic amateur!',
    },
  ],
  'clubs-4': [
    {
      pt: 'Você ousou erguer aço contra minha guarda com essa postura patética? Vá treinar mais cem anos!',
      en: 'You dared raise steel against my stance with that pathetic form? Go train another hundred years!',
    },
    {
      pt: 'Bravura sem disciplina é só barulho antes do meu golpe final.',
      en: 'Bravery without discipline is just noise before my finishing blow.',
    },
  ],
  'spades-4': [
    {
      pt: 'O pedágio destas escadas se paga em sangue — e você acabou de ficar sem troco!',
      en: 'The toll of these stairs is paid in blood — and you just ran out of coin!',
    },
    {
      pt: 'Fraco demais para o primeiro andar, tolo demais para fugir enquanto ainda podia.',
      en: 'Too weak for the first floor, too foolish to flee while you still could.',
    },
  ],

  // Stratum II — The Forgotten Catacombs (5–7)
  'clubs-5': [
    {
      pt: 'Dancei com cavaleiros bem mais rijos que você antes mesmo de perder a carne, querido.',
      en: 'I danced with far stiffer knights than you before I ever lost my flesh, darling.',
    },
    {
      pt: 'Não fique tímido... logo os seus ossos farão ótima companhia aos meus.',
      en: "Don't be shy... soon your bones will keep mine lovely company.",
    },
  ],
  'spades-5': [
    {
      pt: 'Nem carne eu tenho e ainda bati mais duro que você! Levante-se... como meu próximo soldado.',
      en: "I haven't an ounce of flesh left and I still hit harder than you! Rise... as my newest recruit.",
    },
    {
      pt: 'Sua alma faz tanto barulho quanto os seus joelhos tremendo!',
      en: 'Your soul rattles louder than your trembling knees!',
    },
  ],
  'clubs-6': [
    {
      pt: 'Eu lembro de você. Lembro do gosto dos seus amigos e do cheiro do seu medo, ratinho sortudo.',
      en: "I remember you. I remember what your friends tasted like. I remember the smell of your fear, lucky little mouse.",
    },
    {
      pt: 'Corra, ratinho, corra... presa cansada fica muito mais macia no escuro.',
      en: 'Run, little mouse, run... exhausted prey always tastes far more tender in the dark.',
    },
  ],
  'spades-6': [
    {
      pt: 'Ossos estalam tão bonito nas catacumbas... obrigado pelo banquete improvisado!',
      en: 'Bones snap so sweetly in the catacombs... thank you for the midnight feast!',
    },
    {
      pt: 'Você trouxe poções para se curar e acabou apenas temperando o meu jantar.',
      en: 'You brought potions to mend yourself and only seasoned my dinner.',
    },
  ],
  'clubs-7': [
    {
      pt: 'Já esmaguei portões de ferro mais duros que esse seu crânio! Sai da minha sala, mosquitinho!',
      en: "I've smashed iron gates tougher than your skull! Get out of my hall, little gnat!",
    },
    {
      pt: 'Isso aí era sua melhor arma? Pareceu um palito fazendo cócegas!',
      en: 'Was that your finest blade? Felt like a toothpick tickling my ribs!',
    },
  ],
  'spades-7': [
    {
      pt: 'Ninguém cruza o meu portão inteiro! Volte depois — eu ainda nem aqueci os punhos.',
      en: "Nobody crosses my gate in one piece! Come back later — I haven't even warmed up my fists.",
    },
    {
      pt: 'Você bateu na muralha do abismo... e a muralha bateu de volta!',
      en: 'You slammed into the wall of the abyss... and the wall slammed back!',
    },
  ],

  // Stratum III — The Subterranean Abyss (8–10)
  'clubs-8': [
    {
      pt: 'Grite mais alto, meu bem... o seu último suspiro é a minha melodia favorita.',
      en: 'Scream louder, darling... your dying breath is my favorite melody.',
    },
    {
      pt: 'O frio do meu abraço apagou sua chama antes mesmo da lâmina tocar o chão.',
      en: 'The frost of my embrace snuffed your flame before your blade even hit the stone.',
    },
  ],
  'spades-8': [
    {
      pt: 'Aço não fere o vazio, mortal. Seu coração congelou no instante em que cruzou minha névoa.',
      en: 'Steel cannot wound the void, mortal. Your heart froze the moment you entered my mist.',
    },
    {
      pt: 'Você lutou contra a própria sombra e ainda conseguiu perder!',
      en: 'You swung at your own shadow and still managed to lose!',
    },
  ],
  'clubs-9': [
    {
      pt: 'Me corta de novo, pequenino! Minha pele fecha antes de você terminar uma prece!',
      en: 'Cut me again, little one! My hide knits shut before you can finish a prayer!',
    },
    {
      pt: 'Seus golpes são uma massagem maravilhosa. Agora é minha vez de quebrar você ao meio!',
      en: "Your strikes make a lovely massage. Now it's my turn to snap you in half!",
    },
  ],
  'spades-9': [
    {
      pt: 'Sua armadura abriu igual casca de noz! O abismo devora quem hesita.',
      en: 'Your armor cracked like a walnut! The abyss devours all who hesitate.',
    },
    {
      pt: 'Lâmina nenhuma aguenta minhas garras por muito tempo. Próximo!',
      en: 'No blade withstands my claws for long. Next!',
    },
  ],
  'clubs-10': [
    {
      pt: 'Tão apressado para cair de joelhos aos meus pés, docinho? A Corte nem abriu as portas ainda...',
      en: "So eager to drop to your knees at my feet, sweetheart? The Court hasn't even opened its doors yet...",
    },
    {
      pt: 'Seu pulso disparou antes mesmo do meu golpe. Adoro quando os heróis se entregam tão fácil.',
      en: 'Your pulse raced before I even struck. I adore it when heroes surrender so easily.',
    },
    {
      pt: 'Com esse aço trêmulo você achou mesmo que passaria por mim? Que fofo... e que fatal.',
      en: "With that trembling steel you truly thought you'd get past me? How adorable... and how fatal.",
    },
  ],
  'spades-10': [
    {
      pt: 'Shhh... não lute contra o escuro, beleza. Você já perdeu no instante em que me olhou nos olhos.',
      en: "Shhh... don't fight the dark, gorgeous. You lost the moment you met my gaze.",
    },
    {
      pt: 'Seu coração bate tão alto nesse calabouço... deixe-me silenciá-lo bem devagar.',
      en: 'Your heart beats so loudly in these halls... let me quiet it ever so slowly.',
    },
  ],

  // Stratum IV — The Blood Court & The Heart (J, Q, K, A)
  'clubs-11': [
    {
      pt: 'Ajoelhe-se, pequeno verme. Sua carne falha, mas seu cadáver será um servo impecável!',
      en: 'Kneel, little worm. Your flesh fails you, yet your corpse shall make a flawless servant!',
    },
    {
      pt: 'Tanta ousadia para tão pouca magia... vou emoldurar sua alma na minha coleção.',
      en: 'Such audacity for so little magic... I shall frame your soul in my collection.',
    },
  ],
  'spades-11': [
    {
      pt: 'Séculos de estudo arcano contra um aventureiro de lâmina lascada? Pura matemática!',
      en: 'Centuries of forbidden arcana against a delver with a chipped blade? Pure arithmetic!',
    },
    {
      pt: 'A morte não é o fim da sua humilhação — é apenas o começo do meu expediente.',
      en: 'Death is not the end of your humiliation — merely the start of my work.',
    },
  ],
  'clubs-12': [
    {
      pt: 'Que safra deliciosa... quente, corajoso e deliciosamente imprudente. Obrigada pelo brinde, meu bem.',
      en: 'What an exquisite vintage... warm, brave, and deliciously reckless. Thank you for the toast, my dear.',
    },
    {
      pt: 'Você sangra em um tom de carmesim tão elegante! Uma pena que secou tão depressa.',
      en: 'You bleed such an elegant shade of crimson! Pity you ran dry so soon.',
    },
    {
      pt: 'Ajoelhar diante da Rainha não é vergonha, ratinho — é o último privilégio que lhe resta.',
      en: 'Kneeling before the Queen is no shame, little mouse — it is the last privilege left to you.',
    },
  ],
  'spades-12': [
    {
      pt: 'Na minha noite, todos os heróis perdem o fôlego... e o pescoço. Bons sonhos, brinquedinho.',
      en: 'In my night, every hero loses their breath... and their neck. Sweet dreams, little plaything.',
    },
    {
      pt: 'Você me olhou tempo demais no escuro. Agora pertence à minha corte para sempre.',
      en: 'You lingered too long in my gaze. Now you belong to my court forever.',
    },
    {
      pt: 'Fugir enquanto ainda tinha sangue nas veias teria sido mais sábio... mas muito menos divertido.',
      en: 'Fleeing while blood still warmed your veins would have been wiser... though far less entertaining.',
    },
  ],
  'clubs-13': [
    {
      pt: 'Você ousa manchar o mármore do meu trono com sangue tão ralo? Patético!',
      en: 'You dare stain my black marble with such thin blood? Pathetic!',
    },
    {
      pt: 'Meu ferro partiu reis verdadeiros. Você não passou de um arranhão no meu tédio.',
      en: 'My iron has cleaved true monarchs. You were scarcely a scratch upon my boredom.',
    },
  ],
  'spades-13': [
    {
      pt: 'Impérios ajoelharam diante da minha lâmina. Quem você pensou que era ao cruzar meus salões, ratinho?',
      en: 'Empires knelt before my sovereign blade. Who did you think you were, crossing my halls, little mouse?',
    },
    {
      pt: 'Sua coragem diverte, sua fraqueza entedia. Volte quando tiver sangue digno de um rei!',
      en: 'Your courage amuses, your frailty bores. Return when your blood is worthy of a king!',
    },
  ],
  'clubs-14': [
    {
      pt: 'Impérios queimam sob o meu sopro, ratinho. Exércitos viram cinzas — e você achou que uma espadinha bastaria?',
      en: 'Empires burn beneath my breath, little mouse. Armies become ashes — and you thought a trinket blade would suffice?',
    },
    {
      pt: 'O calor das minhas asas transforma heróis em pó dourado. Durma nas cinzas, pequenino.',
      en: 'The heat of my wings turns heroes into gilded dust. Slumber in the ashes, little one.',
    },
  ],
  'spades-14': [
    {
      pt: 'O ratinho que troveja voltou para a nossa batalha? Solte minhas correntes. Eu serei rápido.',
      en: 'The mouse who thunders, come to rejoin our battle? Release my bonds. I will be quick.',
    },
    {
      pt: 'Eu sou o coração deste abismo. Sua lenda termina em um único rugido!',
      en: 'I am the beating heart of this abyss. Your legend ends in a single roar!',
    },
  ],
};

const FALLBACK_TAUNTS: LocalizedText[] = [
  {
    pt: 'A escuridão venceu mais um herói apressado. Levante-se e tente outra vez, ratinho!',
    en: 'The darkness claims another hasty hero. Rise and try again, little mouse!',
  },
];

/**
 * Selects 1 (solo killer) or 2 (killer + strongest remaining blocker in that room)
 * monsters that effectively stopped the player from clearing the room.
 */
export function selectDefeatBosses(state: GameState): ScoundrelCard[] {
  const killer =
    state.lastResolvedCard?.category === 'monster' ? state.lastResolvedCard : null;

  const sortStrongestFirst = (cards: readonly ScoundrelCard[]) =>
    [...cards].sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      if (a.suit === b.suit) return 0;
      return a.suit === 'spades' ? -1 : 1;
    });

  const roomBlockers = sortStrongestFirst(
    state.room.filter((c) => c.category === 'monster' && c.id !== killer?.id)
  );

  if (killer) {
    if (roomBlockers.length > 0) {
      return [killer, roomBlockers[0]];
    }
    return [killer];
  }

  const remaining = sortStrongestFirst(state.score?.remainingMonsters ?? []);
  return remaining.slice(0, 2);
}

/**
 * Picks a defeat taunt for a given monster card, returning a LocalizedText
 * so live PT/EN language toggles translate the same taunt cleanly.
 */
export function pickDefeatTaunt(card: ScoundrelCard | null, randomIndex = Math.random()): LocalizedText {
  const list = (card && DEFEAT_TAUNTS_BY_CARD_ID[card.id]) || FALLBACK_TAUNTS;
  const idx = Math.floor(Math.abs(randomIndex) * list.length) % list.length;
  return list[idx] ?? FALLBACK_TAUNTS[0];
}
