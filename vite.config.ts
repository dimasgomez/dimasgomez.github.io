import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const AUDIO_EXT_RE = /\.(wav|mp3|ogg|flac)$/i;
const BG_EXT_RE = /\.(mp4|webm|mov|jpe?g|png|webp)$/i;
const CARD_IMAGE_EXT_RE = /\.(png|jpe?g|webp|svg)$/i;

function scanFiles(dir: string, extRe: RegExp, baseDir = dir): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanFiles(fullPath, extRe, baseDir));
    } else if (entry.isFile() && extRe.test(entry.name)) {
      results.push(path.relative(baseDir, fullPath).split(path.sep).join('/'));
    }
  }
  return results.sort();
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Auto-indexes local audio (/assets/audio/_index.json) and background media
      // (/assets/bg/_index.json) so dropped files load & randomize immediately with zero 404 probing.
      {
        name: 'media-auto-index',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url ?? '').split('?')[0];
            if (urlPath === '/assets/audio/_index.json') {
              const audioDir = path.resolve(ROOT_DIR, 'public/assets/audio');
              const files = scanFiles(audioDir, AUDIO_EXT_RE);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(JSON.stringify({files}));
              return;
            }
            if (urlPath === '/assets/bg/_index.json') {
              const bgDir = path.resolve(ROOT_DIR, 'public/assets/bg');
              const files = scanFiles(bgDir, BG_EXT_RE);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(JSON.stringify({files}));
              return;
            }
            if (urlPath === '/assets/cards/_index.json') {
              const cardsDir = path.resolve(ROOT_DIR, 'public/assets/cards');
              const files = scanFiles(cardsDir, CARD_IMAGE_EXT_RE);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(JSON.stringify({files}));
              return;
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distAudioDir = path.resolve(ROOT_DIR, 'dist/assets/audio');
          if (fs.existsSync(distAudioDir)) {
            const files = scanFiles(distAudioDir, AUDIO_EXT_RE);
            fs.writeFileSync(
              path.join(distAudioDir, '_index.json'),
              JSON.stringify({files}, null, 2),
              'utf8'
            );
          }
          const distBgDir = path.resolve(ROOT_DIR, 'dist/assets/bg');
          if (fs.existsSync(distBgDir)) {
            const files = scanFiles(distBgDir, BG_EXT_RE);
            fs.writeFileSync(
              path.join(distBgDir, '_index.json'),
              JSON.stringify({files}, null, 2),
              'utf8'
            );
          }
          const distCardsDir = path.resolve(ROOT_DIR, 'dist/assets/cards');
          if (fs.existsSync(distCardsDir)) {
            const files = scanFiles(distCardsDir, CARD_IMAGE_EXT_RE);
            fs.writeFileSync(
              path.join(distCardsDir, '_index.json'),
              JSON.stringify({files}, null, 2),
              'utf8'
            );
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(ROOT_DIR, 'dist');
          const srcAssets = path.resolve(ROOT_DIR, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': ROOT_DIR,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
