# Fundos — Penumbra (`/public/assets/bg/`)

Coloque aqui os fundos locais da tela inicial e das salas da masmorra. Todos os arquivos adicionados são detectados automaticamente:

- **Tela inicial (Opening):**
  - **Vídeos (prioridade máxima, sorteados aleatoriamente):** `open_bg_01.mp4`, `open_bg_02.mp4`, `open_bg_03.mp4`, ... (também aceita `open_bg.mp4` ou `.webm`)
  - **Imagens (fallback automático se não houver vídeo ou falhar, também sorteadas aleatoriamente):** `open_bg_01.jpg`, `open_bg_02.jpg`, ... (também aceita `bg_open.jpg`, `.png` ou `.webp`)
  - Se nenhum existir, o jogo exibe o fundo escuro padrão da mesa.
- **Fallback das salas (modo Ilustração / Fotografia):**
  - `bg_01.webp`, `bg_02.webp`, `bg_03.webp`, ... (também aceita `.jpg`, `.jpeg` ou `.png`, sorteados aleatoriamente)
  - Exibidos automaticamente quando a sala não tiver monstros ou prisioneiros com arte (`.webp`, `.png`, `.jpg`, `.jpeg`) disponível para dividir o fundo.
