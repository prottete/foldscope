const { test } = require("node:test");
const assert = require("node:assert/strict");
const { fold, samples, spectrum } = require("./signal");
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + " != " + y);

test("a negative alias keeps its sign", () => {
  assert.equal(fold(730, 1000), -270);
  assert.equal(fold(2170, 1000), 170);
});
test("samples agree across multiple folds, including arbitrary phase", () => {
  for (let f = 0; f <= 5000; f += 25) {
    const reference = samples(f, 800, 128, 0.37);
    samples(fold(f, 800), 800, 128, 0.37).forEach((v, i) => close(v, reference[i]));
  }
});
test("a sine at Nyquist can disappear", () => {
  samples(500, 1000, 10).forEach(v => close(v, 0));
});
test("DC and Nyquist have no second copy", () => {
  close(spectrum([1, 1, 1, 1])[0], 1);
  close(spectrum([1, -1, 1, -1])[2], 1);
});
test("coherent tones peak in the correct bin for even and odd records", () => {
  for (const n of [31, 32]) {
    const bins = spectrum(samples(7, n, n));
    bins.forEach((v, i) => close(v, i === 7 ? 1 : 0));
  }
});
test("zero sample rate is invalid", () => assert.throws(() => fold(4, 0), RangeError));
