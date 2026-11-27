// A small, dependency-free chart engine. Every chart is drawn onto a <canvas>
// with its own crisp device-pixel-ratio scaling, axis ticks, and legend.
// Public API: lineChart, areaChart, dualLineChart, barChart, donutChart,
// pyramidChart, stackedBarChart — all take (canvas, config).

export const PAL = {
  primary: '#1d5c7a', secondary: '#c25e2e', accent: '#3c7a5a', warn: '#a83a4b',
  ink: '#1a2b33', grid: '#d8e2e6', muted: '#6b7d85',
  series: ['#1d5c7a', '#c25e2e', '#3c7a5a', '#a8862e', '#7a4a8f', '#2f8f8f', '#a83a4b', '#5f6b7a'],
};

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(10, rect.width), h = Math.max(10, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.font = '11px system-ui, sans-serif';
  return { ctx, w, h };
}

function niceTicks(min, max, count = 5) {
  if (min === max) { max = min + 1; }
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => span / s <= count) || 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(6));
  return ticks;
}

function fmtTick(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return (v / 1e9).toFixed(1) + 'B';
  if (a >= 1e6) return (v / 1e6).toFixed(1) + 'M';
  if (a >= 1e4) return (v / 1e3).toFixed(0) + 'k';
  if (a >= 100) return Math.round(v).toString();
  return (+v.toFixed(2)).toString();
}

function axes(ctx, w, h, pad, ticksX, ticksY, xf, yf, labels) {
  ctx.strokeStyle = PAL.grid;
  ctx.fillStyle = PAL.muted;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ticksY.forEach(t => {
    const y = yf(t);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.fillText(fmtTick(t), pad.l - 6, y);
  });
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ticksX.forEach(t => {
    const x = xf(t);
    ctx.fillText(labels ? labels(t) : fmtTick(t), x, h - pad.b + 6);
  });
  // baseline
  ctx.strokeStyle = '#b9c8cd';
  ctx.beginPath(); ctx.moveTo(pad.l, h - pad.b); ctx.lineTo(w - pad.r, h - pad.b); ctx.stroke();
}

export function lineChart(canvas, { series, xLabels, yFormat, xTicksEvery, fill = false, yMin = null }) {
  const { ctx, w, h } = setup(canvas);
  const pad = { l: 52, r: 14, t: 14, b: 30 };
  const all = series.flatMap(s => s.data);
  let lo = yMin !== null ? yMin : Math.min(...all);
  let hi = Math.max(...all);
  if (lo === hi) hi = lo + 1;
  const yTicks = niceTicks(lo, hi);
  lo = yTicks[0]; hi = yTicks[yTicks.length - 1];
  const n = series[0].data.length;
  const xf = i => pad.l + (i / (n - 1)) * (w - pad.l - pad.r);
  const yf = v => h - pad.b - ((v - lo) / (hi - lo)) * (h - pad.t - pad.b);
  const xTicks = [];
  for (let i = 0; i < n; i += (xTicksEvery || Math.ceil(n / 8))) xTicks.push(i);
  axes(ctx, w, h, pad, xTicks, yTicks, xf, yf,
    t => (xLabels ? xLabels[t] : String(t)));
  series.forEach((s, si) => {
    ctx.strokeStyle = s.color || PAL.series[si % PAL.series.length];
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    s.data.forEach((v, i) => { const x = xf(i), y = yf(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
    if (fill && si === 0) {
      const c = s.color || PAL.series[0];
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = c;
      ctx.lineTo(xf(n - 1), h - pad.b); ctx.lineTo(xf(0), h - pad.b);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // endpoint dot + value
    const last = s.data[n - 1];
    ctx.fillStyle = s.color || PAL.series[si % PAL.series.length];
    ctx.beginPath(); ctx.arc(xf(n - 1), yf(last), 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.ink;
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText(yFormat ? yFormat(last) : fmtTick(last), Math.min(xf(n - 1) + 4, w - pad.r - 34), yf(last) - 2);
  });
  legend(ctx, series.map(s => ({ label: s.label, color: s.color || PAL.series[0] })), w);
}

export function dualLineChart(canvas, { left, right, xLabels, leftLabel, rightLabel }) {
  const { ctx, w, h } = setup(canvas);
  const pad = { l: 52, r: 52, t: 26, b: 30 };
  const both = [left.data, right.data];
  const lo = Math.min(...both[0], ...both[1]);
  const hi = Math.max(...both[0], ...both[1]);
  const yTicks = niceTicks(lo, hi);
  const ylo = yTicks[0], yhi = yTicks[yTicks.length - 1];
  const n = left.data.length;
  const xf = i => pad.l + (i / (n - 1)) * (w - pad.l - pad.r);
  const yf = v => h - pad.b - ((v - ylo) / (yhi - ylo)) * (h - pad.t - pad.b);
  const every = Math.ceil(n / 8);
  const xt = []; for (let i = 0; i < n; i += every) xt.push(i);
  axes(ctx, w, h, pad, xt, yTicks, xf, yf, t => (xLabels ? xLabels[t] : String(t)));
  [left, right].forEach((s, si) => {
    ctx.strokeStyle = si === 0 ? PAL.primary : PAL.secondary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    s.data.forEach((v, i) => { const x = xf(i), y = yf(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  });
  legend(ctx, [{ label: `${leftLabel} (left axis)`, color: PAL.primary }, { label: `${rightLabel} (shared axis)`, color: PAL.secondary }], w);
}

export function barChart(canvas, { labels, values, color = PAL.primary, yFormat, highlight = null, horizontal = false }) {
  const { ctx, w, h } = setup(canvas);
  const pad = horizontal ? { l: 110, r: 30, t: 14, b: 26 } : { l: 52, r: 14, t: 14, b: 44 };
  const hi = Math.max(...values) * 1.08;
  const yTicks = niceTicks(0, hi, 4);
  const n = values.length;
  if (!horizontal) {
    const xf = i => pad.l + (i + 0.5) / n * (w - pad.l - pad.r);
    const yf = v => h - pad.b - (v / yTicks[yTicks.length - 1]) * (h - pad.t - pad.b);
    axes(ctx, w, h, pad, [], yTicks, xf, yf);
    const bw = Math.min(38, (w - pad.l - pad.r) / n * 0.62);
    values.forEach((v, i) => {
      const x = xf(i);
      ctx.fillStyle = highlight === i ? PAL.secondary : color;
      ctx.fillRect(x - bw / 2, yf(v), bw, h - pad.b - yf(v));
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(yFormat ? yFormat(v) : fmtTick(v), x, yf(v) - 3);
      ctx.fillStyle = PAL.muted;
      ctx.textBaseline = 'top';
      ctx.fillText(labels[i], x, h - pad.b + 6);
    });
  } else {
    const yf = i => pad.t + (i + 0.5) / n * (h - pad.t - pad.b);
    const xf = v => pad.l + (v / yTicks[yTicks.length - 1]) * (w - pad.l - pad.r);
    ctx.strokeStyle = PAL.grid; ctx.fillStyle = PAL.muted;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    yTicks.forEach(t => {
      const x = xf(t);
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, h - pad.b); ctx.stroke();
      ctx.fillText(fmtTick(t), x + 3, pad.t - 8);
    });
    const bh = Math.min(26, (h - pad.t - pad.b) / n * 0.6);
    values.forEach((v, i) => {
      const y = yf(i);
      ctx.fillStyle = highlight === i ? PAL.secondary : color;
      ctx.fillRect(pad.l, y - bh / 2, xf(v) - pad.l, bh);
      ctx.fillStyle = PAL.muted;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], pad.l - 8, y);
      ctx.fillStyle = PAL.ink;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(yFormat ? yFormat(v) : fmtTick(v), Math.min(xf(v) + 6, w - 34), y);
    });
  }
}

export function stackedBarChart(canvas, { labels, series }) {
  const { ctx, w, h } = setup(canvas);
  const pad = { l: 46, r: 14, t: 26, b: 40 };
  const n = labels.length;
  const xf = i => pad.l + (i + 0.5) / n * (w - pad.l - pad.r);
  const yf = v => h - pad.b - (v / 100) * (h - pad.t - pad.b);
  // 0/25/50/75/100 grid
  ctx.strokeStyle = PAL.grid; ctx.fillStyle = PAL.muted;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  [0, 25, 50, 75, 100].forEach(t => {
    const y = yf(t);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
    ctx.fillText(t + '%', pad.l - 6, y);
  });
  const bw = Math.min(44, (w - pad.l - pad.r) / n * 0.6);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    series.forEach((s, si) => {
      const v = s.data[i];
      const y0 = yf(acc), y1 = yf(acc + v);
      ctx.fillStyle = PAL.series[si % PAL.series.length];
      ctx.fillRect(xf(i) - bw / 2, y1, bw, y0 - y1);
      acc += v;
    });
    ctx.fillStyle = PAL.muted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(labels[i], xf(i), h - pad.b + 6);
  }
  legend(ctx, series.map(s => ({ label: s.label, color: PAL.series[0] })), w);
}

export function donutChart(canvas, { labels, values, colors, centerLabel, centerValue }) {
  const { ctx, w, h } = setup(canvas);
  const cx = Math.min(w * 0.34, 170), cy = h / 2;
  const r = Math.min(cx - 14, cy - 14);
  const total = values.reduce((a, b) => a + b, 0);
  let a0 = -Math.PI / 2;
  values.forEach((v, i) => {
    const a1 = a0 + (v / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fillStyle = colors ? colors[i] : PAL.series[i % PAL.series.length];
    ctx.fill();
    a0 = a1;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = PAL.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(centerValue ?? total, cx, cy - 8);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = PAL.muted;
  ctx.fillText(centerLabel ?? '', cx, cy + 12);
  // legend with values
  const lx = cx + r + 26;
  let ly = cy - values.length * 11;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '12px system-ui, sans-serif';
  labels.forEach((lab, i) => {
    const color = colors ? colors[i] : PAL.series[i % PAL.series.length];
    ctx.fillStyle = color;
    ctx.fillRect(lx, ly - 5, 10, 10);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(`${lab} — ${values[i]}%`, lx + 16, ly);
    ly += 22;
  });
}

export function pyramidChart(canvas, { groups, female, male }) {
  const { ctx, w, h } = setup(canvas);
  const pad = { l: 46, r: 46, t: 22, b: 30 };
  const maxV = Math.max(...female, ...male) * 1.1;
  const rows = groups.length;
  const rh = (h - pad.t - pad.b) / rows;
  const cx = pad.l + (w - pad.l - pad.r) / 2;
  const halfW = (w - pad.l - pad.r) / 2;
  const xf = v => (v / maxV) * halfW;
  ctx.strokeStyle = PAL.grid;
  for (let i = 0; i <= rows; i++) {
    const y = pad.t + i * rh;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
  }
  groups.forEach((g, i) => {
    const y = pad.t + i * rh;
    const f = female[i], m = male[i];
    ctx.fillStyle = '#a8556e';
    ctx.fillRect(cx - xf(f), y + 2, xf(f), rh - 4);
    ctx.fillStyle = '#2f6f8f';
    ctx.fillRect(cx, y + 2, xf(m), rh - 4);
    if (rh > 16) {
      ctx.fillStyle = '#a8556e'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(f + 'k', cx - xf(f) - 5, y + rh / 2);
      ctx.fillStyle = '#2f6f8f'; ctx.textAlign = 'left';
      ctx.fillText(m + 'k', cx + xf(m) + 5, y + rh / 2);
    }
    ctx.fillStyle = PAL.muted; ctx.textAlign = 'center';
    ctx.fillText(g, cx, y + rh / 2 + 1);
  });
  legend(ctx, [{ label: 'Female', color: '#a8556e' }, { label: 'Male', color: '#2f6f8f' }], w);
}

function legend(ctx, items, w) {
  ctx.font = '12px system-ui, sans-serif';
  let tw = items.reduce((a, s) => a + ctx.measureText(s.label).width + 30, 0);
  let x = Math.max(10, (w - tw) / 2 + 14);
  const y = 10;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  items.forEach(s => {
    ctx.fillStyle = s.color;
    ctx.fillRect(x, y - 5, 12, 10);
    ctx.fillStyle = PAL.ink;
    ctx.fillText(s.label, x + 16, y);
    x += ctx.measureText(s.label).width + 30;
  });
}
