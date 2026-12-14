# Cartas — Modo Fotografia (`.png`, `.jpg`, `.jpeg`, `.webp`)

Coloque aqui as fotografias seguindo os nomes dos arquivos em `/public/assets/cards/svg_n/` (ou `svg_d/`):

- Monstros aceitam distinção por naipe: `monster_<nome>_c.png` (Paus ♣ · fêmea, exceto Rei de Paus) e `monster_<nome>_s.png` (Espadas ♠ · macho, exceto Rainha de Espadas), ou `monster_<nome>.png` compartilhado (também aceita `.jpg`, `.jpeg` e `.webp`).
  Exemplos: `monster_vampire_queen_s.png`, `monster_dragon_c.jpg`.
- Poções aceitam arte individual por valor (`potion_2.png` até `potion_10.png`, ou `potion_02.png`..`potion_09.png`) com fallback para `potion_minor.png`, `potion_greater.png`, `potion_elixir.png`.
- Armas e cartas de apoio usam o mesmo nome dos SVGs (ex.: `weapon_runeblade.png`, `card_back.png`, `unarmed_fist.png`).
- **Slideshow de Game Over (Escape / Gloat)**:
  - Prisioneiros resgatados (`6♥–10♥`): `potion_10_escape_01.png` até `potion_10_escape_10.png` (também aceita `.jpg`, `.jpeg`, `.webp` e `potion_06_escape_01`..`potion_09_escape_10`).
  - Monstros vitoriosos: `monster_<nome>_<c|s>_gloat_01.png` até `monster_<nome>_<c|s>_gloat_10.png` (ex.: `monster_wraith_s_gloat_01.png`, ou `monster_incubus_gloat_01.png` para 10♠).
- Cartas sem fotografia correspondente recuam automaticamente para o Modo Ilustração (`ilustra/`) e, se ausentes, para o `.svg` do tema ativo (`svg_n/` no Modo Noturno ou `svg_d/` no Modo Diurno).
