// Sistem Kewarasan (Sanity) & Detak Jantung: menatap Penunggu menguras kewarasan,
// mematikan senter total mengundang Bayang Gelap, lampu darurat/tonikum menenangkan.
export function createSanitySystem() {
  return {
    value: 100,
    heartBpm: 74,
    stareWarning: false,
    darkDread: false,
    dreadPulse: 0,
    update(dt, context) {
      const {
        lookingAtEntity,
        entityDistance,
        hasLineOfSight,
        lightOn,
        nearEmergencyLamp,
        burstActive,
        bayangDistance,
      } = context;
      const prev = this.value;

      if (lookingAtEntity && hasLineOfSight && entityDistance < 9.0) {
        const proximity = 1 - Math.min(1, entityDistance / 9.0);
        const stareDrain = 8 + 24 * proximity * proximity;
        this.value = Math.max(0, this.value - stareDrain * dt);
        this.stareWarning = proximity > 0.18 || this.value < 72;
      } else {
        this.stareWarning = false;
        if (!lightOn && !nearEmergencyLamp && !burstActive) {
          this.value = Math.max(0, this.value - 4.1 * dt);
        } else if (nearEmergencyLamp) {
          this.value = Math.min(100, this.value + 5.6 * dt);
        } else if (lightOn && entityDistance > 6.0) {
          this.value = Math.min(100, this.value + 1.15 * dt);
        }
      }

      // Kehadiran Bayang Gelap di jarak dekat meningkatkan detak jantung drastis
      let targetBpm = 72;
      if (hasLineOfSight && entityDistance < 10.5) {
        targetBpm += (1 - entityDistance / 10.5) * 66;
      }
      if (bayangDistance < 6.5) {
        targetBpm += (1 - bayangDistance / 6.5) * 48;
      }
      targetBpm += (1 - this.value / 100) * 28;
      if (burstActive) targetBpm += 14;
      this.heartBpm += (Math.min(162, targetBpm) - this.heartBpm) * Math.min(1, dt * 4.5);

      const drop = Math.max(0, prev - this.value);
      this.dreadPulse = Math.max(0, this.dreadPulse - dt * 1.8);
      if (drop > 0.1) this.dreadPulse = Math.min(1, this.dreadPulse + drop * 0.06);

      return this.value <= 0;
    },
    restore(amount = 40) {
      this.value = Math.min(100, this.value + amount);
      this.dreadPulse = Math.max(0, this.dreadPulse - 0.35);
    },
  };
}
