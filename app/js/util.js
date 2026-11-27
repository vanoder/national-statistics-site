// Formatting helpers, localStorage-backed UI preferences and CSV export.

const KEY = 'statverania-prefs-v1';

export function prefs(patch) {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { p = {}; }
  if (patch) {
    p = { ...p, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ }
  }
  return p;
}

export function clearPrefs() {
  try { localStorage.removeItem(KEY); } catch { /* noop */ }
}

export function fmtNum(v, digits = 1) {
  return Number(v).toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtPct(v, digits = 1) { return fmtNum(v, digits) + '%'; }

export function fmtPop(millions) { return millions.toFixed(2); }

export function csvFor(series, years, data) {
  const rows = [['year', series.id, series.unit]];
  years.forEach((y, i) => rows.push([y, data[i]]));
  return rows.map(r => r.join(',')).join('\n') + '\n';
}
