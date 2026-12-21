// Senter ronda berat berbaterai: kerucut pin aktif (menahan Penunggu & mengusir Bayang Gelap),
// sakelar shutter [F], kedipan baterai kritis, dan kilat strobe darurat [Q].
export function createFlashlight(drainMult = 1) {
  return {
    on: true,
    battery: 100,
    maxBattery: 100,
    drainPerSec: 1.32 * drainMult,
    lowFlicker: 1,
    burstTimer: 0,
    burstCooldown: 0,
    toggle() {
      if (this.battery <= 0.1) return false;
      this.on = !this.on;
      return this.on;
    },
    recharge(amount = 35) {
      this.battery = Math.min(this.maxBattery, this.battery + amount);
    },
    tryBurst() {
      if (this.burstCooldown > 0 || this.battery < 14) return false;
      this.battery = Math.max(0, this.battery - 14);
      this.burstTimer = 0.52;
      this.burstCooldown = 2.6;
      this.on = true;
      return true;
    },
    update(dt, elapsed) {
      if (this.burstTimer > 0) this.burstTimer = Math.max(0, this.burstTimer - dt);
      if (this.burstCooldown > 0) this.burstCooldown = Math.max(0, this.burstCooldown - dt);

      if (this.on && this.battery > 0) {
        const drainScale = this.burstTimer > 0 ? 2.1 : 1.0;
        this.battery = Math.max(0, this.battery - this.drainPerSec * drainScale * dt);
        if (this.battery <= 0) {
          this.on = false;
        }
      }

      if (!this.on) {
        this.lowFlicker = 0;
      } else if (this.burstTimer > 0) {
        this.lowFlicker = 1.72;
      } else if (this.battery > 28) {
        this.lowFlicker = 0.96 + 0.04 * Math.sin(elapsed * 13.0);
      } else {
        const strain = 1 - this.battery / 28;
        const wave = Math.sin(elapsed * 27.0) * Math.sin(elapsed * 7.3 + 1.2);
        const dip = wave > 0.42 ? strain * 0.58 : 0;
        this.lowFlicker = Math.max(0.32, 0.96 - dip);
      }
    },
    getIntensity() {
      if (!this.on || this.battery <= 0) return 0;
      const ratio = Math.min(1, this.battery / 30);
      return this.lowFlicker * (0.48 + 0.52 * ratio);
    },
    getBeamHalfAngle() {
      return this.burstTimer > 0 ? 0.62 : 0.44;
    },
  };
}
