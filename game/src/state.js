// One run of the table. One job: the data every system edits and the HUD reads.

import { BALLS_PER_GAME, HIGH_SCORES, QUENCH } from './config.js';

export function createRun(highScores = HIGH_SCORES) {
  return {
    phase: 'title',
    score: 0,
    best: 0,
    heatIndex: 0,
    pressure: 0,
    pressureNeed: 8,
    heatReached: 0,
    alloyCollected: Array(6).fill(false),
    alloyHits: Array(6).fill(0),
    ingots: 0,
    anvil: { lit: false, tier: 0, progress: 0, complete: false, strikes: 0 },
    smith: { patience: 0, forges: 0, stage: 0 },
    quench: {
      mode: 'idle',
      t: 0,
      value: 0,
      stand: QUENCH.start,
      standT: 0,
      cooldown: 0,
      rides: 0,
      banked: 0,
    },
    wizard: { active: false, t: 0, started: false },
    ledger: {
      bumper: 0, sling: 0, ramp: 0, alloy: 0, heat: 0,
      anvil: 0, smith: 0, quench: 0, sunforge: 0,
    },
    buckets: {
      bumper: {},
      sling: {},
      ramp: {},
      alloy: {},
      heat: {},
      anvil: {},
      smith: {},
      quench: {},
      sunforge: {},
    },
    counts: {
      bumpers: 0, slings: 0, ramps: 0, alloyHits: 0, heatAdvances: 0,
      anvilStrikes: 0, masterworks: 0, smithForges: 0, quenches: 0, reheat: 0,
    },
    shotLog: [],
    receipt: [],
    ballNumber: 0,
    ballsLeft: BALLS_PER_GAME,
    ballSave: 0,
    outlane: { left: false, right: false },
    extraBalls: 0,
    highs: highScores.map((row) => ({ ...row })),
    startedAt: 0,
    endedAt: 0,
    lastEvent: 'PRESS ENTER TO FORGE',
    title: 'ENTER THE FORGE',
  };
}

export function isLocked(run, alloy) {
  return run.heatIndex + 1 < alloy.unlock;
}

export function allAlloys(run) {
  return run.alloyCollected.every(Boolean);
}

export function resetForNewGame(run) {
  const fresh = createRun(run.highs);
  fresh.best = Math.max(run.best, run.score);
  fresh.phase = 'play';
  fresh.startedAt = performance.now();
  Object.assign(run, fresh);
  return run;
}
