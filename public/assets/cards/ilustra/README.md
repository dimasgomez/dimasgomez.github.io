# Cartas — Modo Ilustração (`.webp`, `.png`, `.jpg`, `.jpeg`)

Coloque aqui as ilustrações em `.webp`, `.png`, `.jpg` ou `.jpeg` seguindo os nomes dos arquivos em `/public/assets/cards/svg_n/` (ou `svg_d/`):

- Monstros aceitam distinção por naipe: `monster_<nome>_c.webp` (Paus ♣ · fêmea, exceto Rei de Paus) e `monster_<nome>_s.webp` (Espadas ♠ · macho, exceto Rainha de Espadas), ou `monster_<nome>.webp` compartilhado (também aceita `.png`, `.jpg` e `.jpeg`).
  Exemplos: `monster_dragon_c.webp`, `monster_troll_s.png`.
- Poções aceitam arte individual por valor (`potion_2.webp` até `potion_10.webp`, ou `potion_02`..`potion_09`, em `.webp`, `.png`, `.jpg` ou `.jpeg`) com fallback para `potion_minor`, `potion_greater`, `potion_elixir`.
- Armas e cartas de apoio usam o mesmo nome dos SVGs (ex.: `weapon_runeblade.webp`, `card_back.webp`, `unarmed_fist.png`).
- **Slideshow de Game Over (Escape / Gloat)**:
  - Prisioneiros resgatados (`6♥–10♥`): `potion_10_escape_01.webp` até `potion_10_escape_10.webp` (também aceita `.png`, `.jpg`, `.jpeg` e `potion_6_escape_01` / `potion_06_escape_01` para 6–9).
  - Monstros vitoriosos: `monster_<nome>_<c|s>_gloat_01.webp` até `monster_<nome>_<c|s>_gloat_10.webp` (ex.: `monster_wraith_s_gloat_01.webp`, ou `monster_incubus_gloat_01.webp` para 10♠).
- Cartas sem ilustração correspondente recuam automaticamente para o `.svg` (ou `.webp`) do tema ativo (`svg_n/` no Modo Noturno ou `svg_d/` no Modo Diurno).
