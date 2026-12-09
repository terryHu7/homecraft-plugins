export function createWishSession() {
  let wish = '';
  return {
    save(value) { if (typeof value !== 'string' || !value.trim()) return false; wish = value.trim().slice(0, 280); return true; },
    read() { return wish; },
    clear() { wish = ''; },
  };
}
