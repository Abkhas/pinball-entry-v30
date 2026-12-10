// A small seeded generator, used only for decoration (sparks, bubbles, embers) so a
// replay of the same run looks the same.

export function createRandom(seed = 1) {
  let state = (seed >>> 0) || 1;
  return function random() {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function range(random, low, high) {
  return low + (high - low) * random();
}

export function pick(random, list) {
  return list[Math.floor(random() * list.length) % list.length];
}
