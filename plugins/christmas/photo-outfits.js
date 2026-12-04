import { createSantaParts } from './outfit.js';
import { createSnowmanParts } from './snowman-outfit.js';

export function createChristmasPhotoOutfits(host, wearables, enabled = true) {
  let unregister = null, disposed = false;
  const supported = typeof host.photo?.registerOutfits === 'function';
  const compatible = !!wearables && createSantaParts(host.characters?.player).length > 0 && createSnowmanParts(host.characters?.player).length > 0;
  let reason = !enabled ? 'disabled' : !supported ? 'photo-outfits-api-unavailable' : !compatible ? 'unsupported-avatar' : null;
  function release() {
    const cleanup = unregister; unregister = null;
    try { cleanup?.(); }
    catch { reason = 'photo-outfits-cleanup-failed'; }
    wearables?.setPhotoSelection(null);
  }
  return {
    setActive(active) {
      if (!active) { release(); return; }
      if (disposed || !enabled || !supported || !compatible || unregister) return;
      try {
        const cleanup = host.photo.registerOutfits({
          id: 'christmas',
          outfits: [
            { id: 'santa', label: { zh: '圣诞套装', en: 'Santa' } },
            { id: 'snowman', label: { zh: '雪人套装', en: 'Snowman' } },
          ],
          apply: selection => wearables.setPhotoSelection(selection),
        });
        if (typeof cleanup !== 'function') throw new TypeError('Photo outfits require cleanup');
        unregister = cleanup; reason = null;
      } catch { wearables.setPhotoSelection(null); reason = 'photo-outfits-registration-failed'; }
    },
    dispose() { disposed = true; release(); },
    getState: () => ({ supported, compatible, active: !!unregister, reason }),
  };
}
