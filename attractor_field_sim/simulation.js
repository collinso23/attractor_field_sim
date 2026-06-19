const canvas = document.getElementById("fieldCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  presetSelect: document.getElementById("presetSelect"),
  aWeight: document.getElementById("aWeight"),
  bWeight: document.getElementById("bWeight"),
  cWeight: document.getElementById("cWeight"),
  drift: document.getElementById("drift"),
  ground: document.getElementById("ground"),
  aValue: document.getElementById("aValue"),
  bValue: document.getElementById("bValue"),
  cValue: document.getElementById("cValue"),
  driftValue: document.getElementById("driftValue"),
  groundValue: document.getElementById("groundValue"),
  resetBtn: document.getElementById("resetBtn"),
  pauseBtn: document.getElementById("pauseBtn"),
  randomizeBtn: document.getElementById("randomizeBtn"),
  stateName: document.getElementById("stateName"),
  stateDesc: document.getElementById("stateDesc"),
};

const presets = [
  { name: "01 Quiet diffusion — low weight / low drift / low ground", a: 0.04, b: 0.03, c: 0.02, drift: 0.10, ground: 0.08 },
  { name: "02 Quiet grounded neutrality — low weight / low drift / high ground", a: 0.04, b: 0.03, c: 0.02, drift: 0.10, ground: 0.88 },
  { name: "03 Diffuse wandering — low weight / high drift / low ground", a: 0.04, b: 0.03, c: 0.02, drift: 0.92, ground: 0.08 },
  { name: "04 Grounded exploration — low weight / high drift / high ground", a: 0.04, b: 0.03, c: 0.02, drift: 0.92, ground: 0.88 },
  { name: "05 Heavy unresolved pull — high weight / low drift / low ground", a: 0.95, b: 0.90, c: 0.92, drift: 0.10, ground: 0.08 },
  { name: "06 Stable coherence — high weight / low drift / high ground", a: 0.95, b: 0.90, c: 0.92, drift: 0.10, ground: 0.88 },
  { name: "07 Turbulent competition — high weight / high drift / low ground", a: 0.95, b: 0.90, c: 0.92, drift: 0.92, ground: 0.08 },
  { name: "08 Controlled turbulence — high weight / high drift / high ground", a: 0.95, b: 0.90, c: 0.92, drift: 0.92, ground: 0.88 },

  { name: "09 Quiet A-bias", a: 0.95, b: 0.03, c: 0.02, drift: 0.10, ground: 0.08 },
  { name: "10 Stable A-lock", a: 0.95, b: 0.03, c: 0.02, drift: 0.10, ground: 0.88 },
  { name: "11 A-vortex", a: 0.95, b: 0.03, c: 0.02, drift: 0.92, ground: 0.08 },
  { name: "12 Guided A-flow", a: 0.95, b: 0.03, c: 0.02, drift: 0.92, ground: 0.88 },

  { name: "13 Quiet B-bias", a: 0.03, b: 0.95, c: 0.02, drift: 0.10, ground: 0.08 },
  { name: "14 Stable B-lock", a: 0.03, b: 0.95, c: 0.02, drift: 0.10, ground: 0.88 },
  { name: "15 B-vortex", a: 0.03, b: 0.95, c: 0.02, drift: 0.92, ground: 0.08 },
  { name: "16 Guided B-flow", a: 0.03, b: 0.95, c: 0.02, drift: 0.92, ground: 0.88 },

  { name: "17 Quiet C-bias", a: 0.03, b: 0.02, c: 0.95, drift: 0.10, ground: 0.08 },
  { name: "18 Stable C-lock", a: 0.03, b: 0.02, c: 0.95, drift: 0.10, ground: 0.88 },
  { name: "19 C-vortex", a: 0.03, b: 0.02, c: 0.95, drift: 0.92, ground: 0.08 },
  { name: "20 Guided C-flow", a: 0.03, b: 0.02, c: 0.95, drift: 0.92, ground: 0.88 },
];

const stateDescriptions = {
  "quiet diffusion": "Calm but weakly defined. D is not moving much and is not strongly anchored.",
  "quiet grounded neutrality": "Stable without strong pull. D is coherent but not committed to A, B, or C.",
  "diffuse wandering": "Moving without an anchor. D drifts through weak attractors.",
  "grounded exploration": "Motion with coherence. D explores while grounding prevents scatter.",
  "heavy unresolved pull": "Strong forces with weak coherence. D feels pressure from A/B/C but lacks anchoring.",
  "stable coherence": "Strong forces, stable balance. D holds A/B/C together without turbulence.",
  "turbulent competition": "Strong attractors and high motion with weak anchoring. D is volatile.",
  "controlled turbulence": "High energy and high structure. D moves strongly but remains coherent.",
  "quiet A-bias": "A dominates quietly, but grounding is weak.",
  "stable A-lock": "A dominates and D is anchored inside A’s basin.",
  "A-vortex": "A dominates while D moves rapidly with weak grounding.",
  "guided A-flow": "A dominates, drift is high, and grounding keeps the motion coherent.",
  "quiet B-bias": "B dominates quietly, but grounding is weak.",
  "stable B-lock": "B dominates and D is anchored inside B’s basin.",
  "B-vortex": "B dominates while D moves rapidly with weak grounding.",
  "guided B-flow": "B dominates, drift is high, and grounding keeps the motion coherent.",
  "quiet C-bias": "C dominates quietly, but grounding is weak.",
  "stable C-lock": "C dominates and D is anchored inside C’s basin.",
  "C-vortex": "C dominates while D moves rapidly with weak grounding.",
  "guided C-flow": "C dominates, drift is high, and grounding keeps the motion coherent.",
  "mixed attractor state": "Intermediate custom setting that does not match a named preset cleanly.",
};

let width = canvas.width;
let height = canvas.height;
let dpr = window.devicePixelRatio || 1;
let paused = false;
let t = 0;
let driftSeed = Math.random() * 1000;
let trail = [];

const colors = {
  A: { core: "rgba(190, 135, 255, 1)", glow: "rgba(168, 85, 247, ", line: "rgba(196, 181, 253," },
  B: { core: "rgba(103, 232, 249, 1)", glow: "rgba(6, 182, 212, ", line: "rgba(125, 211, 252," },
  C: { core: "rgba(253, 224, 71, 1)", glow: "rgba(234, 179, 8, ", line: "rgba(253, 224, 71," },
};

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(640, Math.floor(rect.width * dpr));
  canvas.height = Math.max(420, Math.floor(rect.height * dpr));
  width = canvas.width;
  height = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

const D = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
};

function attractorPositions() {
  return {
    A: { name: "A", x: width * 0.22, y: height * 0.28, weight: Number(ui.aWeight.value), color: colors.A },
    B: { name: "B", x: width * 0.78, y: height * 0.30, weight: Number(ui.bWeight.value), color: colors.B },
    C: { name: "C", x: width * 0.50, y: height * 0.78, weight: Number(ui.cWeight.value), color: colors.C },
  };
}

function resetD() {
  D.x = width * 0.5;
  D.y = height * 0.50;
  D.vx = 0;
  D.vy = 0;
  trail = [];
}

function length(x, y) {
  return Math.sqrt(x * x + y * y);
}

function classify() {
  const weights = {
    A: Number(ui.aWeight.value),
    B: Number(ui.bWeight.value),
    C: Number(ui.cWeight.value),
  };
  const values = Object.values(weights);
  const maxW = Math.max(...values);
  const minW = Math.min(...values);
  const highCount = values.filter(v => v > 0.80).length;
  const dominant = Object.entries(weights).sort((a, b) => b[1] - a[1])[0][0];
  const driftHigh = Number(ui.drift.value) >= 0.55;
  const groundHigh = Number(ui.ground.value) >= 0.55;
  const allLow = maxW < 0.12;
  const allHigh = minW > 0.80;
  const singleDominant = highCount === 1 && maxW > 0.80 && values.filter(v => v < 0.15).length >= 2;

  if (allLow && !driftHigh && !groundHigh) return "quiet diffusion";
  if (allLow && !driftHigh && groundHigh) return "quiet grounded neutrality";
  if (allLow && driftHigh && !groundHigh) return "diffuse wandering";
  if (allLow && driftHigh && groundHigh) return "grounded exploration";

  if (allHigh && !driftHigh && !groundHigh) return "heavy unresolved pull";
  if (allHigh && !driftHigh && groundHigh) return "stable coherence";
  if (allHigh && driftHigh && !groundHigh) return "turbulent competition";
  if (allHigh && driftHigh && groundHigh) return "controlled turbulence";

  if (singleDominant) {
    if (!driftHigh && !groundHigh) return `quiet ${dominant}-bias`;
    if (!driftHigh && groundHigh) return `stable ${dominant}-lock`;
    if (driftHigh && !groundHigh) return `${dominant}-vortex`;
    if (driftHigh && groundHigh) return `guided ${dominant}-flow`;
  }

  return "mixed attractor state";
}

function updateLabels() {
  ui.aValue.textContent = Number(ui.aWeight.value).toFixed(2);
  ui.bValue.textContent = Number(ui.bWeight.value).toFixed(2);
  ui.cValue.textContent = Number(ui.cWeight.value).toFixed(2);
  ui.driftValue.textContent = Number(ui.drift.value).toFixed(2);
  ui.groundValue.textContent = Number(ui.ground.value).toFixed(2);
  const name = classify();
  ui.stateName.textContent = name;
  ui.stateDesc.textContent = stateDescriptions[name] || stateDescriptions["mixed attractor state"];
}

function applyPreset(preset) {
  ui.aWeight.value = preset.a;
  ui.bWeight.value = preset.b;
  ui.cWeight.value = preset.c;
  ui.drift.value = preset.drift;
  ui.ground.value = preset.ground;
  updateLabels();
  resetD();
}

function setupPresets() {
  presets.forEach((preset, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = preset.name;
    ui.presetSelect.appendChild(option);
  });
  applyPreset(presets[0]);
}

function drawBackground() {
  const gradient = ctx.createRadialGradient(width * 0.5, height * 0.52, 10, width * 0.5, height * 0.52, width * 0.72);
  gradient.addColorStop(0, "rgba(20, 30, 68, 0.92)");
  gradient.addColorStop(0.55, "rgba(7, 10, 26, 0.98)");
  gradient.addColorStop(1, "rgba(2, 4, 12, 1)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "rgba(180, 200, 255, 0.20)";
  ctx.lineWidth = 1;
  const spacing = Math.max(38 * dpr, width / 28);
  for (let x = 0; x < width; x += spacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.26;
  for (let i = 0; i < 110; i++) {
    const x = (Math.sin(i * 17.12 + driftSeed) * 0.5 + 0.5) * width;
    const y = (Math.cos(i * 11.87 + driftSeed * 0.7) * 0.5 + 0.5) * height;
    const r = (0.6 + (i % 5) * 0.3) * dpr;
    ctx.fillStyle = "rgba(241, 245, 255, 0.55)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAttractor(a) {
  const ringBase = (45 + a.weight * 105) * dpr;
  const opacity = 0.10 + a.weight * 0.55;

  ctx.save();
  for (let i = 3; i >= 1; i--) {
    ctx.beginPath();
    ctx.fillStyle = `${a.color.glow}${0.06 * i * a.weight})`;
    ctx.arc(a.x, a.y, ringBase * i * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = Math.max(1, 1.5 * dpr);
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.setLineDash([8 * dpr, 10 * dpr]);
    ctx.strokeStyle = `${a.color.line}${opacity / i})`;
    ctx.arc(a.x, a.y, ringBase * i * 0.42, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.fillStyle = a.color.core;
  ctx.shadowBlur = 24 * dpr;
  ctx.shadowColor = a.color.core;
  ctx.arc(a.x, a.y, (8 + a.weight * 18) * dpr, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(241, 245, 255, 0.94)";
  ctx.font = `${16 * dpr}px ui-sans-serif, system-ui`;
  ctx.textAlign = "center";
  ctx.fillText(`Attractor ${a.name}`, a.x, a.y - (36 + a.weight * 20) * dpr);
  ctx.fillStyle = "rgba(199, 210, 254, 0.82)";
  ctx.font = `${12 * dpr}px ui-sans-serif, system-ui`;
  ctx.fillText(`weight ${a.weight.toFixed(2)}`, a.x, a.y - (18 + a.weight * 12) * dpr);
  ctx.restore();
}

function drawStream(a) {
  const weight = a.weight;
  const dx = a.x - D.x;
  const dy = a.y - D.y;
  const mx = (a.x + D.x) / 2;
  const my = (a.y + D.y) / 2;
  const curve = Math.sin(t * 0.018 + a.name.charCodeAt(0)) * 26 * dpr;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.lineCap = "round";

  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(D.x, D.y);
    ctx.quadraticCurveTo(mx - dy * 0.09 + curve * i, my + dx * 0.09 - curve * i, a.x, a.y);
    ctx.strokeStyle = `${a.color.line}${0.04 + weight * 0.16 - i * 0.025})`;
    ctx.lineWidth = (2 + weight * 8 - i * 1.2) * dpr;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrounding() {
  const ground = Number(ui.ground.value);
  ctx.save();
  ctx.translate(D.x, D.y);
  ctx.rotate(t * 0.003);

  if (ground > 0.2) {
    ctx.strokeStyle = `rgba(148, 163, 184, ${0.10 + ground * 0.34})`;
    ctx.lineWidth = Math.max(1, 2 * dpr);
    for (let i = 1; i <= 4; i++) {
      const r = (18 + i * 17 + ground * 18) * dpr;
      ctx.beginPath();
      ctx.rect(-r, -r, r * 2, r * 2);
      ctx.stroke();
    }

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const r1 = 18 * dpr;
      const r2 = (58 + ground * 46) * dpr;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "rgba(148, 163, 184, 0.05)";
    ctx.beginPath();
    ctx.arc(0, 0, 82 * dpr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTrail() {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const alpha = i / trail.length;
    ctx.fillStyle = `rgba(196, 181, 253, ${alpha * 0.26})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, (1 + alpha * 6) * dpr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawD() {
  const drift = Number(ui.drift.value);

  drawGrounding();

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.shadowBlur = 32 * dpr;
  ctx.shadowColor = "white";
  ctx.beginPath();
  ctx.arc(D.x, D.y, 12 * dpr, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 + drift * 0.35})`;
  ctx.lineWidth = 2 * dpr;
  ctx.beginPath();
  ctx.arc(D.x, D.y, (22 + drift * 20) * dpr, 0, Math.PI * 2);
  ctx.stroke();

  const speed = length(D.vx, D.vy);
  if (speed > 0.01) {
    const angle = Math.atan2(D.vy, D.vx);
    const arrowLen = (34 + drift * 76) * dpr;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.18 + drift * 0.4})`;
    ctx.lineWidth = (2 + drift * 3) * dpr;
    ctx.beginPath();
    ctx.moveTo(D.x, D.y);
    ctx.lineTo(D.x + Math.cos(angle) * arrowLen, D.y + Math.sin(angle) * arrowLen);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(241, 245, 255, 0.92)";
  ctx.font = `${14 * dpr}px ui-sans-serif, system-ui`;
  ctx.textAlign = "center";
  ctx.fillText("D", D.x, D.y + 5 * dpr);
  ctx.restore();
}

function stepPhysics() {
  const attractors = Object.values(attractorPositions());
  const drift = Number(ui.drift.value);
  const ground = Number(ui.ground.value);
  const anchorX = width * 0.5;
  const anchorY = height * 0.5;

  let ax = 0;
  let ay = 0;

  for (const a of attractors) {
    const dx = a.x - D.x;
    const dy = a.y - D.y;
    const dist = Math.max(40 * dpr, length(dx, dy));
    const force = (a.weight * 1.95 * dpr) / (dist / (160 * dpr));
    ax += (dx / dist) * force;
    ay += (dy / dist) * force;
  }

  const driftAngle = Math.sin(t * 0.011 + driftSeed) * Math.PI * 2 + Math.cos(t * 0.017 + driftSeed * 0.4);
  const jitterAngle = Math.random() * Math.PI * 2;
  const driftForce = drift * 0.64 * dpr;
  ax += Math.cos(driftAngle) * driftForce;
  ay += Math.sin(driftAngle) * driftForce;
  ax += Math.cos(jitterAngle) * driftForce * 0.22;
  ay += Math.sin(jitterAngle) * driftForce * 0.22;

  const gx = anchorX - D.x;
  const gy = anchorY - D.y;
  ax += gx * ground * 0.0018;
  ay += gy * ground * 0.0018;

  const damping = 0.985 - ground * 0.12;
  D.vx = (D.vx + ax) * damping;
  D.vy = (D.vy + ay) * damping;

  D.x += D.vx;
  D.y += D.vy;

  const margin = 28 * dpr;
  if (D.x < margin || D.x > width - margin) D.vx *= -0.6;
  if (D.y < margin || D.y > height - margin) D.vy *= -0.6;
  D.x = Math.min(width - margin, Math.max(margin, D.x));
  D.y = Math.min(height - margin, Math.max(margin, D.y));

  trail.push({ x: D.x, y: D.y });
  const maxTrail = Math.floor(25 + drift * 150);
  if (trail.length > maxTrail) trail.shift();
}

function render() {
  t++;
  if (!paused) stepPhysics();

  drawBackground();
  drawTrail();

  const attractors = Object.values(attractorPositions());
  attractors.forEach(drawStream);
  attractors.forEach(drawAttractor);
  drawD();

  requestAnimationFrame(render);
}

ui.presetSelect.addEventListener("change", () => applyPreset(presets[Number(ui.presetSelect.value)]));
[ui.aWeight, ui.bWeight, ui.cWeight, ui.drift, ui.ground].forEach(input => {
  input.addEventListener("input", () => {
    ui.presetSelect.value = "";
    updateLabels();
  });
});
ui.resetBtn.addEventListener("click", resetD);
ui.pauseBtn.addEventListener("click", () => {
  paused = !paused;
  ui.pauseBtn.textContent = paused ? "Resume" : "Pause";
});
ui.randomizeBtn.addEventListener("click", () => {
  driftSeed = Math.random() * 1000;
  trail = [];
});

window.addEventListener("resize", () => {
  resizeCanvas();
  resetD();
});

resizeCanvas();
setupPresets();
resetD();
render();
