export function createDeliveryState({ delay = 6, approach = 14, fall = 0.8, departure = 7 } = {}) {
  return {
    phase: 'idle',
    elapsed: 0,
    claimed: false,
    ready: true,
    get canClaim() { return this.phase === 'offering' && this.ready && this.elapsed >= fall && !this.claimed; },
    get progress() {
      const duration = this.phase === 'approaching' ? approach : this.phase === 'offering' ? fall : departure;
      return Math.min(1, this.elapsed / duration);
    },
    update(seconds, night, active, ready = true) {
      this.ready = ready;
      if (!active || !night) {
        this.phase = this.claimed ? 'complete' : 'idle';
        this.elapsed = 0;
        return;
      }
      const delta = Number.isFinite(seconds) ? Math.min(0.25, Math.max(0, seconds)) : 0;
      if (this.phase === 'complete') return;
      this.elapsed += delta;
      if (this.phase === 'idle' && this.elapsed >= delay) { this.phase = 'approaching'; this.elapsed = 0; }
      else if (this.phase === 'approaching' && ready) { this.phase = 'offering'; this.elapsed = 0; }
      else if (this.phase === 'offering' && !ready) this.elapsed = 0;
      else if (this.phase === 'departing' && this.elapsed >= departure) { this.phase = 'complete'; this.elapsed = 0; }
    },
    accept() {
      if (!this.canClaim) return false;
      this.claimed = true;
      this.phase = 'departing';
      this.elapsed = 0;
      return true;
    },
    decline() {
      if (this.phase !== 'offering' && this.phase !== 'approaching') return false;
      this.phase = 'departing'; this.elapsed = 0;
      return true;
    },
    reset() { this.phase = 'idle'; this.elapsed = 0; this.claimed = false; },
  };
}
