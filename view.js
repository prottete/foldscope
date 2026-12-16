"use strict";
const el = id => document.getElementById(id);
const mint = "#66e5d1";
const coral = "#ff9876";
const n = 128;

function grid(id, divisions) {
  const canvas = el(id);
  const c = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  c.fillStyle = "#0b181f";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#233840";
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i <= divisions; i++) {
    const x = (i + 0.5) * w / (divisions + 1);
    c.moveTo(x, 0);
    c.lineTo(x, h);
  }
  for (let i = 1; i < 6; i++) {
    c.moveTo(0, i * h / 6);
    c.lineTo(w, i * h / 6);
  }
  c.stroke();
  return { c, w, h };
}

function plotWave(f, rate, phase, values) {
  const { c, w, h } = grid("scope", 15);
  const y = v => h * (0.5 - 0.39 * v);
  for (const [hz, color] of [[f, mint], [fold(f, rate), coral]]) {
    c.beginPath();
    c.lineWidth = 4;
    c.strokeStyle = color;
    for (let x = 0; x <= w; x++) {
      const t = (16 * x / w - 0.5) / rate;
      c.lineTo(x, y(wave(hz, t, phase)));
    }
    c.stroke();
  }
  values.slice(0, 16).forEach((v, i) => {
    c.beginPath();
    c.arc((i + 0.5) * w / 16, y(v), 10, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.strokeStyle = "#081317";
    c.stroke();
    c.fill();
  });
}

function plotBins(values) {
  const { c, w, h } = grid("bins", 8);
  const bars = spectrum(values);
  const stride = w / bars.length;
  const peak = Math.max(...bars);
  bars.forEach((v, i) => {
    c.fillStyle = v === peak ? coral : mint;
    c.fillRect((i + 0.14) * stride, h, stride * 0.72, -h * v / 1.35);
  });
}

function settings() {
  return [+el("freq").value, +el("rate").value, +el("phase").value * Math.PI / 180];
}

function render() {
  const [f, rate, phase] = settings();
  const alias = Math.abs(fold(f, rate));
  const values = samples(f, rate, n, phase);
  const silent = values.every(v => Math.abs(v) < 1e-9);
  el("hz").textContent = f + " Hz";
  el("rateLabel").textContent = rate + " Hz";
  el("phaseLabel").textContent = el("phase").value + "°";
  el("alias").textContent = silent ? "No signal" : alias + " Hz";
  el("nyquist").textContent = "Nyquist " + rate / 2 + " Hz";
  el("time").textContent = 16000 / rate === Math.round(16000 / rate)
    ? 16000 / rate + " ms" : (16000 / rate).toFixed(2) + " ms";
  el("bin").textContent = (rate / n).toFixed(3) + " Hz / bin";
  let note = "Below Nyquist, the two curves overlap. Raise the input above half the sample rate to see them separate.";
  if (f > rate / 2) note = "Two different waves hit every white dot. From these samples alone, you cannot tell which one was recorded.";
  if (f === rate / 2) note = "At Nyquist, the samples alternate in sign. Try shifting phase to zero.";
  if (f === 0) note = "A constant input gives only a DC component. Change phase to adjust the level.";
  if (silent) note = "Every sample lands on zero. Move the phase slider to see what the sampler missed.";
  if (alias * n % rate && !silent) note += " Energy spreads across bins because the record contains a partial cycle.";
  el("explain").textContent = note;
  plotWave(f, rate, phase, values);
  plotBins(values);
}

function preset(f, rate, phase) {
  el("freq").value = f;
  el("rate").value = rate;
  el("phase").value = phase;
  render();
}

document.querySelectorAll("input").forEach(input => input.oninput = render);
el("mirror").onclick = () => preset(750, 1000, 25);
el("zero").onclick = () => preset(500, 1000, 0);
el("leak").onclick = () => preset(215, 1000, 0);
el("export").onclick = () => {
  const [f, rate, phase] = settings();
  const rows = samples(f, rate, n, phase).map((v, i) => [i, i / rate, v].join(","));
  const blob = new Blob(["index,seconds,value\n", rows.join("\n"), "\n"], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "foldscope.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();
