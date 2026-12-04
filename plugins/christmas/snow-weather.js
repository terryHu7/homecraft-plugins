export function createSnowWeather(host, enabled = true) {
  const supported = typeof host.getWeatherMode === 'function' && typeof host.setWeatherMode === 'function';
  let active = false;
  let previous = null;
  let owned = false;
  let disposed = false;
  const unsubscribe = enabled && supported ? host.events?.on('weather', ({ mode }) => {
    if (active && mode !== 'snow') owned = false;
  }) : null;

  function setActive(next) {
    next = Boolean(next) && enabled && supported;
    if (disposed || next === active) return;
    active = next;
    if (active) {
      previous = host.getWeatherMode();
      owned = typeof previous === 'string' && previous !== 'snow';
      if (owned) host.setWeatherMode('snow');
    } else {
      const restore = owned && host.getWeatherMode() === 'snow';
      owned = false;
      if (restore) host.setWeatherMode(previous);
      previous = null;
    }
  }

  return {
    setActive,
    dispose() {
      if (disposed) return;
      setActive(false);
      disposed = true;
      unsubscribe?.();
    },
  };
}
