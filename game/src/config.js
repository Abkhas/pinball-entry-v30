// Balance, palette and the printed payoffs every other module reads.
// One job: the numbers on the table's spec sheet.

export const WIDTH = 1280;
export const HEIGHT = 800;
export const STEP = 1 / 120;
export const HUD_TOP = 84;
export const HUD_BOTTOM = 84;
export const PLAY_TOP = HUD_TOP;
export const PLAY_BOTTOM = HEIGHT - HUD_BOTTOM;

export const COLORS = {
  ember: '#ff5a2a',
  lava: '#ff7a1f',
  gold: '#ffc247',
  hot: '#fff0b8',
  cream: '#ffe9c4',
  anvil: '#2c211d',
  iron: '#6f6058',
  steel: '#b9aca3',
  char: '#1a0f0b',
  coal: '#3a241b',
  brick: '#4b2a1c',
  copper: '#d97b4a',
  bronze: '#c98a3b',
  gray: '#9aa0a6',
  silver: '#d7e2e8',
  mithril: '#8ad7ff',
  adamant: '#ff4d3d',
  quench: '#6fd7ff',
  good: '#8dff9e',
};

export const HEATS = [
  { name: 'EMBER', payoff: 'RULE: standard forge', color: '#ff8a3d' },
  { name: 'BLAZE', payoff: 'RULE: pop bumpers 8,000 → 10,000', color: '#ff9f3d' },
  { name: 'INFERNO', payoff: 'RULE: slings 6,000 → 9,000 · reforge 5,000', color: '#ff7a1f' },
  { name: 'MAGMA', payoff: 'RULE: ramps 18,000 → 24,000 · quench floor 40,000', color: '#ff5f2e' },
  { name: 'SUNFORGE', payoff: 'RULE: every hit +5,000 forge bonus', color: '#ffd15c' },
];

export const ALLOYS = [
  { id: 'COPPER', value: 10000, unlock: 1, color: '#d97b4a', symbol: 'Cu' },
  { id: 'BRONZE', value: 25000, unlock: 1, color: '#c98a3b', symbol: 'Bz' },
  { id: 'IRON', value: 50000, unlock: 1, color: '#9aa0a6', symbol: 'Fe' },
  { id: 'STEEL', value: 100000, unlock: 1, color: '#d7e2e8', symbol: 'St' },
  { id: 'MITHRIL', value: 250000, unlock: 4, color: '#8ad7ff', symbol: 'Mi' },
  { id: 'ADAMANT', value: 500000, unlock: 5, color: '#ff6a4d', symbol: 'Ad' },
];

export const MASTERWORKS = [
  { name: 'DAGGER', value: 100000, hits: 3, icon: 'dagger' },
  { name: 'SWORD', value: 250000, hits: 3, icon: 'sword' },
  { name: 'CROWN', value: 1000000, hits: 3, icon: 'crown' },
];

export const PAYOFFS = {
  bumper: 8000,
  bumperBlaze: 10000,
  sling: 6000,
  slingInferno: 9000,
  ramp: 18000,
  rampMagma: 24000,
  anvil: 5000,
  reforge: 2000,
  reforgeInferno: 5000,
  heatStep: 15000,
  sunforge: 5000,
  smithGrand: 2500000,
  wizardSeconds: 60,
  wizardMultiplier: 5,
};

export const QUENCH = {
  start: 100000,
  floor: 20000,
  magmaFloor: 40000,
  sunforgeStart: 150000,
  seconds: 10,
  reheatCost: 5,
  reheatValue: 100000,
};

export const ECONOMY = {
  alloyIngots: 3,
  heatIngots: 3,
  masterworkIngots: 10,
  smithIngots: 10,
  extraBall: 25,
};

export const SMITH = {
  patience: 12,
  stages: [
    { at: 0, face: 'CALM', eyes: '#ffb45e' },
    { at: 4, face: 'STERN', eyes: '#ffd15c' },
    { at: 8, face: 'GRIN', eyes: '#fff0b8' },
    { at: 11, face: 'FURIOUS', eyes: '#fff8dc' },
  ],
};

export const HIGH_SCORES = [
  { name: 'ZOE', score: 1400000 },
  { name: 'MAX', score: 900000 },
  { name: 'PIP', score: 780000 },
  { name: 'ADA', score: 640000 },
  { name: 'ROOK', score: 420000 },
];

export const BALL_SAVE_SECONDS = 16;
export const BALLS_PER_GAME = 3;
export const MAX_BALL_SPEED = 1850;
