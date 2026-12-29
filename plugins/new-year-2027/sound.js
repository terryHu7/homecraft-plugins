// Precomputed procedural pressure pulse, noise tail, and scattered crackles.
// Respects the site's mute switch and unlocks audio only on user interaction.
export function createReports(host) {
  let ctx;
  let bus;
  let report;

  function unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || !host.sound?.on) return;
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    ctx = new AudioCtx();
    bus = ctx.createGain();
    bus.gain.value = 0.28;
    bus.connect(ctx.destination);
    const rate = ctx.sampleRate;
    report = ctx.createBuffer(1, Math.floor(rate * 1.7), rate);
    const wave = report.getChannelData(0);
    let low = 0;
    for (let i = 0; i < wave.length; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      low += 0.043 * (noise - low);
      const thump = Math.sin(280 * t + 12 * (1 - Math.exp(-30 * t))) * Math.exp(-10 * t);
      wave[i] = Math.min(1, t * 425) * (thump * 0.66 + noise * 0.6 * Math.exp(-42 * t) + 2.3 * low * Math.exp(-3.4 * t));
    }
    for (let j = 0; j < 40; j++) {
      const at = Math.floor((0.23 + Math.random() * 0.92) * rate);
      for (let i = 0; i < rate * 0.04 && at + i < wave.length; i++) {
        wave[at + i] += (Math.random() - 0.5) * 0.14 * Math.exp(-160 * i / rate);
      }
    }
  }

  function sync() {
    if (!ctx || !bus) return;
    bus.gain.value = document.hidden || !host.sound?.on ? 0 : 0.28;
  }

  const opts = { signal: host.signal };
  document.addEventListener('pointerdown', unlock, opts);
  document.addEventListener('keydown', unlock, opts);
  document.addEventListener('visibilitychange', sync, opts);
  document.getElementById('soundButton')?.addEventListener('click', () => {
    unlock();
    sync();
  }, opts);
  host.onDispose(() => ctx?.close().catch(() => {}));

  return shell => {
    if (!host.sound?.on || !ctx || ctx.state !== 'running' || document.hidden) return;
    const p = host.stage.camera.position;
    const distance = Math.hypot(p.x - shell.x, p.y - shell.y, p.z - shell.z);
    const source = ctx.createBufferSource();
    source.buffer = report;
    source.playbackRate.value = 1.35 - shell.radius * 0.025 + Math.random() * 0.12;
    source.connect(bus);
    source.start(ctx.currentTime + Math.min(0.4, distance / 343));
  };
}
