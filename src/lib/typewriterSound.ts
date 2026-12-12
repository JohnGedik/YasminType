export function createTypewriterSamples(sampleRate: number, correct: boolean): Float32Array {
  const samples = new Float32Array(Math.ceil(sampleRate * 0.095));
  let noiseState = correct ? 1234567 : 7654321;
  for (let index = 0; index < samples.length; index += 1) {
    const time = index / sampleRate;
    noiseState = (Math.imul(noiseState, 1664525) + 1013904223) >>> 0;
    const noise = noiseState / 0x80000000 - 1;
    const strike = Math.exp(-time * 160);
    const release = time >= 0.04 ? Math.exp(-(time - 0.04) * 210) : 0;
    const resonance = Math.exp(-time * 75) * (
      Math.sin(2 * Math.PI * (correct ? 1450 : 950) * time) * 0.32 +
      Math.sin(2 * Math.PI * 2700 * time) * 0.16
    );
    samples[index] = (noise * (strike * 0.6 + release * 0.28) + resonance) * (correct ? 0.1 : 0.07);
  }
  return samples;
}
