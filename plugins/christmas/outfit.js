const red = { tex: 'paint', tint: 0xb73f3c };
const white = { tex: 'paint', tint: 0xf2eee1 };
const black = { tex: 'paint', tint: 0x302c2c };
const gold = { tex: 'paint', tint: 0xd9b56b };

export function createSantaParts(character) {
  if (character?.profile !== 'homecraft:humanoid-v1') return [];
  const torso = character.getAnchor('torso');
  const limbs = ['arm.right', 'arm.left', 'leg.right', 'leg.left'].map(name => character.getAnchor(name));
  if (!torso || limbs.some(anchor => !anchor)) return [];
  const target = (anchor, kind, boxes) => ({ anchor, kind, boxes, slot: 'clothing', width: 1, depth: 1 });
  const arms = limbs.slice(0, 2).map((anchor, index) => {
    const elbow = character.getAnchor(index ? 'arm.left.forearm' : 'arm.right.forearm');
    if (!elbow) return [target(anchor, `outfit:sleeve${index}`, [
      [0, -0.48, 0, 0.244, 0.55, 0.244, red],
      [0, -0.51, 0, 0.254, 0.09, 0.254, white],
    ])];
    return [
      target(anchor, `outfit:upperSleeve${index}`, [[0, -0.345, 0, 0.244, 0.355, 0.244, red]]),
      target(elbow, `outfit:forearmSleeve${index}`, [
        [0, -0.185, 0, 0.244, 0.195, 0.244, red],
        [0, -0.22, 0, 0.254, 0.08, 0.254, white],
      ]),
    ];
  });
  return [
    target(torso, 'outfit:coat', [
      [0, -0.345, 0, 0.474, 0.69, 0.25, red],
      [0, -0.335, 0.136, 0.075, 0.64, 0.018, white],
      [0, 0.27, 0, 0.486, 0.075, 0.263, white],
      [0, -0.345, 0, 0.486, 0.075, 0.263, white],
      [0, -0.18, 0, 0.49, 0.105, 0.27, black],
      [0, -0.17, 0.148, 0.11, 0.085, 0.02, gold],
    ]),
    ...arms.flat(),
    ...limbs.slice(2).map((anchor, index) => target(anchor, `outfit:trousers${index}`, [
      [0, -0.55, 0, 0.244, 0.56, 0.244, red],
      [0, -0.69, 0.015, 0.254, 0.18, 0.28, black],
    ])),
  ];
}
