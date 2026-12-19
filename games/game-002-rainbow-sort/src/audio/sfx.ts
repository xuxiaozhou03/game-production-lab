export type SfxName = 'select' | 'pour' | 'invalid' | 'undo' | 'win' | 'tap';
export class SoundEffects {
  private context: AudioContext | null = null;
  private enabled = true;
  unlock(): void {
    if (this.context || typeof window === 'undefined') return;
    const AudioCtor = window.AudioContext;
    if (AudioCtor) this.context = new AudioCtor();
    if (this.context?.state === 'suspended') void this.context.resume();
  }
  setEnabled(enabled: boolean): void { this.enabled = enabled; }
  play(name: SfxName): void {
    if (!this.enabled || !this.context) return;
    const patterns: Record<SfxName, [number, number, number]> = {
      select: [520, 0.045, 0.035], pour: [390, 0.13, 0.055], invalid: [155, 0.09, 0.035],
      undo: [620, 0.08, 0.04], win: [660, 0.28, 0.05], tap: [480, 0.04, 0.025]
    };
    const [frequency, duration, gainValue] = patterns[name];
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = name === 'pour' ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    if (name === 'win') oscillator.frequency.linearRampToValueAtTime(990, this.context.currentTime + duration);
    gain.gain.setValueAtTime(gainValue, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    oscillator.connect(gain); gain.connect(this.context.destination);
    oscillator.start(); oscillator.stop(this.context.currentTime + duration);
  }
}
