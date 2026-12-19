export function advanceProgress(score: number, targetScore: number): number {
  if (!Number.isInteger(score) || score < 0) {
    throw new Error('score must be a non-negative integer');
  }
  if (!Number.isInteger(targetScore) || targetScore < 1) {
    throw new Error('targetScore must be a positive integer');
  }
  return Math.min(score + 1, targetScore);
}
