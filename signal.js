"use strict";

// A signed frequency preserves phase when a sine folds below zero.
function fold(frequency, rate) {
  if (!Number.isFinite(frequency) || !Number.isFinite(rate) || rate <= 0) {
    throw new RangeError("Enter a finite frequency and a positive sample rate");
  }
  return frequency - rate * Math.floor(frequency / rate + 0.5);
}

function wave(frequency, seconds, phase = 0) {
  return Math.sin(2 * Math.PI * frequency * seconds + phase);
}

function samples(frequency, rate, count, phase = 0) {
  return Array.from({ length: count }, (_, i) => wave(frequency, i / rate, phase));
}

// Return the single-sided amplitude spectrum of a real sequence.
// Rectangular window, no padding. Only the non-DC, non-Nyquist bins have mirrors.
function spectrum(values) {
  const n = values.length;
  if (n === 0) return [];
  return Array.from({ length: Math.floor(n / 2) + 1 }, (_, k) => {
    let re = 0;
    let im = 0;
    for (let j = 0; j < n; j++) {
      const theta = 2 * Math.PI * j * k / n;
      re += values[j] * Math.cos(theta);
      im -= values[j] * Math.sin(theta);
    }
    const scale = (k === 0 || k * 2 === n) ? 1 : 2;
    return scale * Math.hypot(re, im) / n;
  });
}

if (typeof module !== "undefined") module.exports = { fold, wave, samples, spectrum };
