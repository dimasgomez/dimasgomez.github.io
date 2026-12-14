# Local Audio Assets — Scoundrel

Coloque arquivos de áudio locais (`.wav`, `.mp3`, `.ogg` ou `.flac`) neste diretório e liste seus caminhos em `manifest.json` (ou altere `"probeAll": true` em `manifest.json` para detecção automática). Enquanto um arquivo não estiver presente, o motor de áudio em `/src/audio/soundEngine.ts` reproduz automaticamente a síntese Web Audio exclusiva daquela carta ou travessia.

## Estrutura de caminhos suportada

### 0. Abertura, Trilha Sonora, Travessia e Ambiente
- `music/opening.wav` (ou `opening.wav` na raiz) — música de abertura em loop na tela inicial
- `music/ost_01.wav`, `music/ost_02.wav`, ... (ou `ost_01.wav` na raiz) — trilha sonora da masmorra em loop aleatório com intervalos curtos
- `rooms/room_01.wav`, `rooms/room_02.wav`, ... (ou `room_01.wav` na raiz) — sons de travessia ao entrar em cada nova sala (porta, grade de ferro, fenda, passos)
- `ambient/amb_01.wav`, `ambient/amb_02.wav`, ... (ou `amb_01.wav` na raiz) — som ambiente aleatório das salas da masmorra

### 1. Sobrescrita exata por carta (prioridade máxima)
- `/assets/audio/cards/<cardId>_enter.wav` (ex.: `spades-13_enter.wav`, `clubs-7_enter.wav`)
- `/assets/audio/cards/<cardId>_battle.wav` (ex.: `spades-13_battle.wav`)
- `/assets/audio/cards/<cardId>.wav` (para armas e poções, ex.: `diamonds-10.wav`, `hearts-9.wav`)

### 2. Monstros por arquétipo e naipe/gênero (`_c` = ♣ / `_s` = ♠)
Cada monstro aceita versões diferenciadas por naipe (`_enter_c.wav` / `_battle_c.wav` para ♣ e `_enter_s.wav` / `_battle_s.wav` para ♠), com fallback automático para o arquivo compartilhado (`_enter.wav` / `_battle.wav`):
- `monsters/slime_enter.wav` · `monsters/slime_battle.wav` (2 — neutro, sem gênero vocal; aceita `_c`/`_s` opcionais)
- `monsters/goblin_enter_{c,s}.wav` · `monsters/goblin_battle_{c,s}.wav` (3 — fêmea `_c` / macho `_s`)
- `monsters/hobgoblin_enter_{c,s}.wav` · `monsters/hobgoblin_battle_{c,s}.wav` (4 — fêmea `_c` / macho `_s`)
- `monsters/skeleton_enter_{c,s}.wav` · `monsters/skeleton_battle_{c,s}.wav` (5 — fêmea `_c` / macho `_s`)
- `monsters/ghoul_enter_{c,s}.wav` · `monsters/ghoul_battle_{c,s}.wav` (6 — fêmea `_c` / macho `_s`)
- `monsters/ogre_enter_{c,s}.wav` · `monsters/ogre_battle_{c,s}.wav` (7 — rugido; fêmea `_c` / macho `_s`)
- `monsters/wraith_enter_{c,s}.wav` · `monsters/wraith_battle_{c,s}.wav` (8 — Banshee fêmea `_c` / Espectro macho `_s`)
- `monsters/troll_enter_{c,s}.wav` · `monsters/troll_battle_{c,s}.wav` (9 — Trola fêmea `_c` / Troll macho `_s`)
- `monsters/succubus_enter.wav` · `monsters/succubus_battle.wav` (10♣ — fêmea) / `monsters/incubus_enter.wav` · `monsters/incubus_battle.wav` (10♠ — macho)
- `monsters/lich_enter_{c,s}.wav` · `monsters/lich_battle_{c,s}.wav` (J/11 — Feiticeira Lich fêmea `_c` / Grão-Lich macho `_s`)
- `monsters/vampire_queen_enter_{c,s}.wav` · `monsters/vampire_queen_battle_{c,s}.wav` (Q/12 — 2 rainhas fêmeas, correspondentes aos 2 reis)
- `monsters/vampire_king_enter_{c,s}.wav` · `monsters/vampire_king_battle_{c,s}.wav` (K/13 — 2 reis machos, correspondentes às 2 rainhas)
- `monsters/dragon_enter.wav` · `monsters/dragon_battle.wav` (A/14 — neutro, sem gênero vocal; aceita `_c`/`_s` opcionais)

### 3. Armas por família
- `weapons/dagger.wav` (2)
- `weapons/short_sword.wav` (3)
- `weapons/hand_axe.wav` (4)
- `weapons/battle_axe.wav` (5)
- `weapons/longsword.wav` (6)
- `weapons/bastard_sword.wav` (7)
- `weapons/halberd.wav` (8)
- `weapons/greatsword.wav` (9)
- `weapons/runeblade.wav` (10)
- `weapons/club.wav` · `weapons/spear.wav` (famílias extras prontas para expansão)

### 4. Poções e Prisioneiros
- `potions/potion_minor.wav` (01–03 — fallback para poções menores)
- `potions/potion_greater.wav` (04–05 — poções maiores e fallback para 06–10)
- `potions/potion_06.wav` até `potions/potion_10.wav` (06–10 — sons individualizados dos prisioneiros resgatados)
- `potions/potion_wasted.wav` (2ª poção descartada no mesmo turno ou tomada com 20 HP)
- `potions/potion_hover.wav` (ou `sfx/potion_hover.wav` — hover para poções 01–05 e fallback de 06–10)
- `potions/06_hover.wav` até `potions/10_hover.wav` (hover individualizado para 6♥–10♥)

### 5. Efeitos gerais
- `sfx/deal.wav`, `sfx/victory.wav`, `sfx/defeat.wav`
- `sfx/flee.wav` e variantes opcionais `sfx/flee_01.wav` até `sfx/flee_10.wav` (também aceitos na raiz `/assets/audio/`, randomizados automaticamente a cada fuga)
