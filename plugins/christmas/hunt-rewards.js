export const HUNT_REWARDS = Object.freeze(['snowman', 'reindeer', 'santa', 'tree']);
export const REWARD_NAMES = Object.freeze({
  snowman: ['雪人套装', 'Snowman outfit'],
  reindeer: ['麋鹿玩偶', 'Reindeer plush'],
  santa: ['圣诞老人玩偶', 'Santa plush'],
  tree: ['圣诞树玩偶', 'Christmas tree plush'],
});

export function createHuntRewards(giftIds, random = Math.random) {
  const ids = [...new Set(giftIds)];
  const deck = ids.length >= HUNT_REWARDS.length ? [...HUNT_REWARDS, ...Array(ids.length - HUNT_REWARDS.length).fill(null)] : [];
  for (let index = deck.length - 1; index > 0; index--) {
    const sample = random(), other = Math.min(index, Math.max(0, Math.floor((Number.isFinite(sample) ? sample : 0) * (index + 1))));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  const opened = new Set(), earned = new Set();
  return {
    claim(id) {
      const index = ids.indexOf(id);
      if (!deck.length || index < 0 || opened.has(id)) return null;
      opened.add(id);
      const reward = deck[index];
      if (reward) earned.add(reward);
      return reward;
    },
    reset() { opened.clear(); earned.clear(); },
    getState: () => ({ unlocked: [...earned], opened: opened.size, total: deck.length, complete: !!deck.length && opened.size === ids.length }),
  };
}
