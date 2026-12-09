const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const limited = (value, fallback, minimum, maximum) => Number.isFinite(value) ? Math.min(maximum, Math.max(minimum, value)) : fallback;

export function validMonthDay(value) {
  if (typeof value !== 'string' || !/^\d{2}-\d{2}$/.test(value)) return false;
  const [month, day] = value.split('-').map(Number);
  const probe = new Date(Date.UTC(2000, month - 1, day));
  return probe.getUTCMonth() + 1 === month && probe.getUTCDate() === day;
}

export function normalizeOptions(value = {}) {
  const source = record(value);
  const season = record(source.season);
  const placements = record(source.placements);
  const visit = record(source.visit);
  const nightSky = record(source.nightSky);
  const feature = (name, maximum) => ({ enabled: source[name] !== false && record(source[name]).enabled !== false, count: Math.floor(limited(record(source[name]).count, maximum, 0, maximum)) });
  const warnings = [];
  let timeZone = typeof season.timeZone === 'string' ? season.timeZone : 'local';
  if (timeZone !== 'local') {
    try { new Intl.DateTimeFormat('en-US', { timeZone }).format(); }
    catch { warnings.push(`Invalid time zone "${timeZone}"; using browser local time.`); timeZone = 'local'; }
  }
  return {
    placement: source.placement === 'manual' ? 'manual' : 'auto',
    detail: ['low', 'high'].includes(source.detail) ? source.detail : 'auto',
    treeCount: Math.floor(limited(source.treeCount, 1, 0, 3)),
    gifts: source.gifts !== false,
    treeDecorations: source.treeDecorations !== false,
    portalDecorations: source.portalDecorations !== false,
    photoFrame: source.photoFrame !== false,
    photoOutfits: source.photoOutfits !== false,
    snowCaps: source.snowCaps !== false,
    snowWeather: source.snowWeather !== false,
    hats: source.hats !== false,
    outfit: source.outfit !== false,
    animatedLights: source.animatedLights !== false,
    daytimeNpc: source.daytimeNpc !== false,
    candyCanes: feature('candyCanes', 8),
    snowmen: feature('snowmen', 2),
    huntGifts: { ...feature('huntGifts', 5), count: Math.floor(limited(record(source.huntGifts).count, 5, 4, 5)) },
    cocoaStall: { ...feature('cocoaStall', 1), enabled: source.cocoaStall === true || record(source.cocoaStall).enabled === true },
    wishMailbox: { ...feature('wishMailbox', 1), enabled: source.wishMailbox === true || record(source.wishMailbox).enabled === true },
    snowFootprints: source.snowFootprints !== false,
    nightSky: { enabled: source.nightSky === true || nightSky.enabled === true, aurora: nightSky.aurora !== false, meteors: nightSky.meteors !== false },
    visit: { enabled: visit.enabled !== false, delay: limited(visit.delay, 6, 0, 120), approach: limited(visit.approach, 14, 2, 45), magicFallback: visit.magicFallback === true },
    showButton: source.showButton !== false,
    season: {
      enabled: season.enabled !== false,
      start: validMonthDay(season.start) ? season.start : '12-01',
      end: validMonthDay(season.end) ? season.end : '12-25',
      timeZone,
    },
    placements: {
      trees: Array.isArray(placements.trees) ? placements.trees.slice(0, 3) : [],
      gifts: Array.isArray(placements.gifts) ? placements.gifts.slice(0, 12) : [],
      wreaths: Array.isArray(placements.wreaths) ? placements.wreaths.slice(0, 8) : [],
      garlands: Array.isArray(placements.garlands) ? placements.garlands.slice(0, 8) : [],
      bows: Array.isArray(placements.bows) ? placements.bows.slice(0, 8) : [],
      candles: Array.isArray(placements.candles) ? placements.candles.slice(0, 8) : [],
      reindeer: Array.isArray(placements.reindeer) ? placements.reindeer.slice(0, 1) : [],
      candyCanes: Array.isArray(placements.candyCanes) ? placements.candyCanes.slice(0, 8) : [],
      snowmen: Array.isArray(placements.snowmen) ? placements.snowmen.slice(0, 2) : [],
      huntGifts: Array.isArray(placements.huntGifts) ? placements.huntGifts.slice(0, 5) : [],
      cocoaStall: Array.isArray(placements.cocoaStall) ? placements.cocoaStall.slice(0, 1) : [],
      wishMailbox: Array.isArray(placements.wishMailbox) ? placements.wishMailbox.slice(0, 1) : [],
    },
    warnings,
  };
}

export function isInSeason(date, season) {
  if (!season.enabled) return true;
  if (!Number.isFinite(date.getTime())) return false;
  let month = date.getMonth() + 1;
  let day = date.getDate();
  if (season.timeZone !== 'local') {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: season.timeZone, month: '2-digit', day: '2-digit' }).formatToParts(date);
    month = Number(parts.find(part => part.type === 'month').value);
    day = Number(parts.find(part => part.type === 'day').value);
  }
  const current = month * 100 + day;
  const start = Number(season.start.replace('-', ''));
  const end = Number(season.end.replace('-', ''));
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
}
