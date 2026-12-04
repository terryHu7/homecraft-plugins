export function collectHatTargets(characters, limit = 12, includePlayer = true) {
  if (!characters || !Number.isInteger(limit) || limit <= 0) return [];
  const targets = [];
  for (const character of characters.list()) {
    if (!includePlayer) {
      let playerOwned = false;
      for (let parent = character.root; parent; parent = parent.parent) if (parent === characters.player?.root) playerOwned = true;
      if (playerOwned) continue;
    }
    const anchor = character.getAnchor('head.top');
    if (!anchor?.size) continue;
    targets.push({ character, anchor, kind: character === characters.player ? 'player' : character.kind, slot: 'hat', width: anchor.size.width, depth: anchor.size.depth });
    if (targets.length >= limit) break;
  }
  return targets;
}
