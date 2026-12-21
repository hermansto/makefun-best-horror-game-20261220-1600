// Uji determinisme: applyShotScenario('pin') dijalankan 2x, output harus identik
import { applyShotScenario } from './game/src/shots.js';

function makeWorld() {
  return {
    player: { x: 15.6, y: 19.6, dirX: -0.04, dirY: -0.999, sprinting: false, moving: false },
    level: {
      doors: new Map([['10,22', { open: 0, locked: false, target: 0, name: 'x' }], ['21,22', { open: 0, locked: false, target: 0, name: 'x' }], ['21,5', { open: 0, locked: false, target: 0, name: 'x' }]]),
      items: [{ collected: false }, { collected: false }, { collected: false }, { collected: false }, { collected: false }, { collected: false }],
      bells: [{ x: 0, y: 0, pulse: 0 }, { x: 0, y: 0, pulse: 0 }],
      altar: { x: 0, y: 0, sealed: false },
      exitGate: { x: 0, y: 0, open: false },
      emergencyLights: [{ x: 0, y: 0, phase: 0 }],
      shift: { code: 'R-037', label: 'test', batteryDrainMult: 1, spawns: { penunggu: { x: 15, y: 14 }, gema: { x: 25, y: 18 }, bayang: { x: 6, y: 13 } } },
      grid: [[0, 0], [0, 0]],
      width: 32, height: 32,
      playerStart: { x: 16, y: 20, dirX: 0, dirY: 1 },
    },
    threats: {
      penunggu: { kind: 'penunggu', label: 'PENUNGGU', x: 15, y: 14, state: 'STALK', stunTimer: 0, pinGauge: 0, patrolIndex: 0, patrolWait: 1.2, lastKnownX: 15, lastKnownY: 14, memoryTimer: 0, stepPhase: 0, animTime: 0, patrolPoints: [] },
      gema: { kind: 'gema', label: 'GEMA', x: 25, y: 18, state: 'STALK', stunTimer: 0, patrolIndex: 0, patrolWait: 1.4, lureX: 25, lureY: 18, lureTimer: 0, noiseX: 25, noiseY: 18, noiseTimer: 0, stepPhase: 0, animTime: 0, patrolPoints: [] },
      bayang: { kind: 'bayang', label: 'BAYANG', x: 6, y: 13, state: 'DORMANT', repelTimer: 0, patrolIndex: 0, patrolWait: 1.8, stepPhase: 0, animTime: 0, patrolPoints: [] },
    },
    flashlight: { on: true, battery: 100, maxBattery: 100, drainPerSec: 1.32, lowFlicker: 1, burstTimer: 0, burstCooldown: 0, toggle() { }, recharge() { }, tryBurst() { return false; }, update() { }, getIntensity() { return 0.5; }, getBeamHalfAngle() { return 0.44; } },
    sanity: { value: 100, heartBpm: 74, stareWarning: false, darkDread: false, dreadPulse: 0, update() { return false; }, restore() { } },
    fusesInstalled: 0, sealsCollected: 0, gensetOn: false, decoyCharges: 2,
    elapsed: 0, mode: 'title', deathReason: '', ending: null, prompt: '',
    threatInfo: { caughtBy: null, penungguDistance: 10, penungguLos: false, penungguLooking: false, penungguPinnedNow: false, bayangDistance: 12, bayangRepelledNow: false },
    activeWaves: [],
    stats: { beamPins: 0, bellsRung: 0, strobesUsed: 0 },
    eventBanner: null,
    lightLevels: [0.72],
  };
}

function snapshot(w) {
  return JSON.stringify({
    player: w.player,
    flashlight: { on: w.flashlight.on, battery: w.flashlight.battery, burstTimer: w.flashlight.burstTimer, burstCooldown: w.flashlight.burstCooldown, lowFlicker: w.flashlight.lowFlicker },
    sanity: { value: w.sanity.value, heartBpm: w.sanity.heartBpm, stareWarning: w.sanity.stareWarning },
    penunggu: { x: w.threats.penunggu.x, y: w.threats.penunggu.y, state: w.threats.penunggu.state, pinGauge: w.threats.penunggu.pinGauge, stunTimer: w.threats.penunggu.stunTimer },
    gema: { x: w.threats.gema.x, y: w.threats.gema.y, state: w.threats.gema.state },
    bayang: { x: w.threats.bayang.x, y: w.threats.bayang.y, state: w.threats.bayang.state },
    stats: w.stats,
    lightLevels: w.lightLevels,
    fuses: w.fusesInstalled, seals: w.sealsCollected,
  });
}

const results = [];
for (const shot of ['pin', 'lonceng', 'bayang']) {
  const w1 = makeWorld(); applyShotScenario(shot, w1);
  const w2 = makeWorld(); applyShotScenario(shot, w2);
  const s1 = snapshot(w1); const s2 = snapshot(w2);
  results.push({ shot, identical: s1 === s2, len: s1.length });
}
console.log(JSON.stringify(results, null, 2));
const allOk = results.every(r => r.identical);
console.log(allOk ? 'DETERMINISME: PASS' : 'DETERMINISME: FAIL');
process.exit(allOk ? 0 : 1);
