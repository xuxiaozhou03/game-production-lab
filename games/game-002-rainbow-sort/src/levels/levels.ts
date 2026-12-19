import type { Board } from '../core/water-sort';

export type LevelDefinition = { id: number; name: string; hint: string; colors: string[]; tubes: Board };
export const LEVELS: LevelDefinition[] = [
  { id: 1, name: '初识彩虹', hint: '选择一支试管，再点选目标试管', colors: ['coral', 'aqua'], tubes: [['aqua', 'aqua', 'coral', 'coral'], ['coral', 'coral', 'aqua', 'aqua'], []] },
  { id: 2, name: '花园小径', hint: '善用空试管，为颜色腾出空间', colors: ['coral', 'aqua', 'lemon'], tubes: [['aqua', 'aqua', 'coral', 'lemon'], ['coral', 'aqua', 'coral', 'lemon'], ['coral', 'lemon', 'aqua', 'lemon'], [], []] },
  { id: 3, name: '三色花圃', hint: '先整理顶部颜色，再逐步归位', colors: ['coral', 'aqua', 'lemon'], tubes: [['aqua', 'lemon', 'aqua', 'aqua'], ['coral', 'coral', 'aqua', 'coral'], ['lemon', 'coral', 'lemon', 'lemon'], []] },
  { id: 4, name: '彩虹温室', hint: '观察连续颜色段，规划中间步骤', colors: ['coral', 'aqua', 'lemon', 'violet'], tubes: [['lemon', 'aqua', 'lemon', 'coral'], ['lemon', 'coral', 'violet', 'coral'], ['violet', 'aqua', 'coral', 'lemon'], ['aqua', 'aqua', 'violet', 'violet'], [], []] },
  { id: 5, name: '花园庆典', hint: '完成最后的颜色整理，点亮花园', colors: ['coral', 'aqua', 'lemon', 'violet'], tubes: [['lemon', 'coral', 'aqua', 'lemon'], ['violet', 'aqua', 'coral', 'violet'], ['aqua', 'violet', 'coral', 'lemon'], ['aqua', 'violet', 'coral', 'lemon'], [], []] }
];
