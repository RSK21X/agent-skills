/**
 * Deterministic PRNG — xoshiro128** with a SplitMix32 seed expansion.
 *
 * See nodes/00-foundation/deterministic-random/SKILL.md for why every rule here
 * exists. The short version: gameplay and visual randomness must run through
 * this so that capture produces byte-identical frames, and each subsystem must
 * `fork()` once in init() so its draws cannot perturb another subsystem's.
 *
 * Zero dependencies. Runs in Node and in the browser.
 */
export class Rng {
  constructor(seed = 0x9e3779b9) {
    this.seed(seed);
  }

  /**
   * SplitMix32 expands one weak 32-bit seed into four well-distributed state
   * words. Seeding xoshiro's state directly from a small integer leaves it
   * correlated for the first few hundred draws, which shows up as a visible
   * pattern in the first row of whatever you scatter.
   */
  seed(s) {
    let z = s >>> 0;
    const next = () => {
      z = (z + 0x9e3779b9) >>> 0;
      let x = z;
      x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
      x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
      return (x ^ (x >>> 15)) >>> 0;
    };
    this.s0 = next();
    this.s1 = next();
    this.s2 = next();
    this.s3 = next();
    this._spare = undefined;
    return this;
  }

  /** Uniform uint32. */
  u32() {
    const rot = (x, k) => ((x << k) | (x >>> (32 - k))) >>> 0;
    const result = Math.imul(rot(Math.imul(this.s1, 5) >>> 0, 7), 9) >>> 0;
    const t = (this.s1 << 9) >>> 0;
    this.s2 ^= this.s0;
    this.s3 ^= this.s1;
    this.s1 ^= this.s2;
    this.s0 ^= this.s3;
    this.s2 ^= t;
    this.s3 = rot(this.s3, 11);
    return result;
  }

  /** Uniform [0,1). */
  float() {
    return this.u32() / 4294967296;
  }

  /** Uniform [min,max). */
  range(min, max) {
    return min + (max - min) * this.float();
  }

  /** Uniform integer [min,max], inclusive both ends. */
  int(min, max) {
    return min + (this.u32() % (max - min + 1));
  }

  /** Uniform [-1,1]. */
  signed() {
    return this.float() * 2 - 1;
  }

  /** Standard normal via Box–Muller; the pair's second sample is cached. */
  gauss() {
    if (this._spare !== undefined) {
      const v = this._spare;
      this._spare = undefined;
      return v;
    }
    let u = 0;
    while (u === 0) u = this.float();
    const r = Math.sqrt(-2 * Math.log(u));
    const th = 2 * Math.PI * this.float();
    this._spare = r * Math.sin(th);
    return r * Math.cos(th);
  }

  pick(arr) {
    return arr[this.u32() % arr.length];
  }

  /**
   * Uniform point inside the unit disc — bullet spread, particle emission.
   *
   * The Math.sqrt is not optional. `r = float()` gives density proportional to
   * 1/r, visibly bunched at the centre: a weapon feels more accurate than its
   * stated cone and a particle jet reads as a spike instead of a cone.
   */
  disc(out = { x: 0, y: 0 }) {
    const r = Math.sqrt(this.float());
    const a = this.float() * Math.PI * 2;
    out.x = Math.cos(a) * r;
    out.y = Math.sin(a) * r;
    return out;
  }

  /** Uniform direction on the unit sphere. */
  sphere(out = { x: 0, y: 0, z: 0 }) {
    const z = this.signed();
    const a = this.float() * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    out.x = Math.cos(a) * r;
    out.y = Math.sin(a) * r;
    out.z = z;
    return out;
  }

  /**
   * Independent stream derived from this one. Call ONCE per subsystem, in
   * init(). This is what makes adding a draw in one subsystem unable to move a
   * single vertex in another.
   */
  fork() {
    return new Rng(this.u32());
  }

  /** Snapshot of the internal state, for determinism assertions. */
  state() {
    return [this.s0, this.s1, this.s2, this.s3];
  }
}

/**
 * Deterministic value noise, keyed on its input rather than on stream position.
 *
 * For anything that must be reproducible AND stateless — camera shake, a hash
 * over world position. Consumes no stream, so it can run every frame without
 * making the stream's position depend on frame rate.
 */
export function hashNoise(x, seed = 0) {
  const xi = Math.floor(x);
  const f = x - xi;
  const h = (i) => {
    let n = (i | 0) ^ Math.imul(seed, 374761393);
    n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
    n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
    n ^= n >>> 15;
    return ((n >>> 0) / 4294967296) * 2 - 1;
  };
  const u = f * f * (3 - 2 * f);
  return h(xi) * (1 - u) + h(xi + 1) * u;
}

/** Sum of octaves of hashNoise — for shake envelopes and organic drift. */
export function hashFbm(x, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    sum += hashNoise(x * f, seed + i * 101) * amp;
    norm += amp;
    f *= 2.13;
    amp *= 0.5;
  }
  return sum / Math.max(norm, 1e-6);
}
