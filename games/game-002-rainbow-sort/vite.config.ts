import { defineConfig } from 'vite';
export default defineConfig({ base: process.env.GITHUB_PAGES ? '/game-production-lab/games/rainbow-sort/' : '/' });