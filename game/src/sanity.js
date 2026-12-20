// Sistem Kewarasan (Sanity) & Detak Jantung: menatap Penunggu menguras kewarasan,
// kegelapan mengikis perlahan, lampu darurat/tonikum memulihkan fokus.
export function createSanitySystem() {
  return {
    value: 100,
    heartBpm: 74,
    stareWarning: false,
    dreadPulse: 0,
    update(dt, context) {
      const {
        lookingAtEntity,
        entityDistance,
        hasLineOfSight,
        lightOn,
        nearEmergencyLamp,
        burstActive,
      } = context;

      const prev = this.value;

      if (lookingAtEntity && hasLineOfSight && entityDistance < 8.5) {
        const proximity = 1 - Math.min(1, entityDistance / 8.5);
        const stareDrain = 9 + 26 * proximity * proximity;
        this.value = Math.max(0, this.value - stareDrain * dt);
        this.stareWarning = proximity > 0.22 || this.value < 72;
      } else {
        this.stareWarning = false;
        if (!lightOn && !nearEmergencyLamp && !burstActive) {
          this.value = Math.max(0, this.value - 3.4 * dt);
        } else if (nearEmergencyLamp) {
          this.value = Math.min(100, this.value + 5.2 * dt);
        } else if (lightOn && entityDistance > 6.0) {
          this.value = Math.min(100, this.value + 1.1 * dt);
        }
      }

      // Detak jantung mengikuti ancaman & penurunan kewarasan secara konsisten
      let targetBpm = 72;
      if (hasLineOfSight && entityDistance < 10) {
        const danger = 1 - entityDistance / 10;
        targetBpm += danger * 68;
      }
      targetBpm += (1 - this.value / 100) * 26;
      if (burstActive) targetBpm += 14;
      this.heartBpm += (Math.min(158, targetBpm) - this.heartBpm) * Math.min(1, dt * 4.2);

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
