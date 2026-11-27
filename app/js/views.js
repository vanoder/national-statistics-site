// All page views. Each view returns an HTML string; interactive wiring happens
// in mount functions called by the router after the HTML lands.

import * as D from './data.js';
import { lineChart, dualLineChart, barChart, donutChart, pyramidChart, stackedBarChart, PAL } from './charts.js';
import { csvFor, fmtNum, fmtPct, fmtPop, prefs } from './util.js';

export const SECTIONS = [
  { id: 'home', label: 'Overview' },
  { id: 'population', label: 'Population' },
  { id: 'economy', label: 'Economy' },
  { id: 'labor', label: 'Labour' },
  { id: 'education', label: 'Education & Health' },
  { id: 'regions', label: 'Regions' },
  { id: 'explorer', label: 'Explorer' },
  { id: 'about', label: 'About' },
];

const pctChange = (curr, prev, digits = 1) => prev ? ((curr / prev - 1) * 100) : 0;
const ppChange = (curr, prev, digits = 2) => curr - prev;

// Chip for indicators where DOWN is good (inflation, unemployment).
const yoyChip = (curr, prev, digits = 1) => {
  const d = ppChange(curr, prev, digits);
  const cls = Math.abs(d) < 1e-9 ? 'chip-flat' : d < 0 ? 'chip-good' : 'chip-bad';
  const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '—';
  return `<span class="chip ${cls}">${arrow} ${d > 0 ? '+' : ''}${d.toFixed(digits)} pp vs ${'2024'}</span>`;
};

// Chip for indicators where UP is good (GDP, wages, life expectancy).
const yoyChipUp = (curr, prev, digits = 1) => {
  const p = pctChange(curr, prev, digits);
  const cls = Math.abs(p) < 1e-9 ? 'chip-flat' : p > 0 ? 'chip-good' : 'chip-bad';
  const arrow = p > 0 ? '▲' : p < 0 ? '▼' : '—';
  return `<span class="chip ${cls}">${arrow} ${p > 0 ? '+' : ''}${p.toFixed(digits)}% vs 2024</span>`;
};


// Percentage-point chips: up-good (GDP growth) and down-good (policy rate).
const yoyChipPPUp = (curr, prev, digits = 1) => {
  const d = curr - prev;
  const cls = Math.abs(d) < 1e-9 ? 'chip-flat' : d > 0 ? 'chip-good' : 'chip-bad';
  const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '—';
  return `<span class="chip ${cls}">${arrow} ${d > 0 ? '+' : ''}${d.toFixed(digits)} pp vs 2024</span>`;
};
const yoyChipPPDown = (curr, prev, digits = 2) => {
  const d = curr - prev;
  const cls = Math.abs(d) < 1e-9 ? 'chip-flat' : d < 0 ? 'chip-good' : 'chip-bad';
  const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '—';
  return `<span class="chip ${cls}">${arrow} ${d > 0 ? '+' : ''}${d.toFixed(digits)} pp vs 2024</span>`;
};

const card = (label, value, chip, note) => `
  <div class="stat-card">
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    ${chip ? `<div class="stat-chip">${chip}</div>` : ''}
    ${note ? `<div class="stat-note">${note}</div>` : ''}
    </div>`;

const footnote = (n, text) => `<p class="footnote"><sup>${n}</sup> ${text}</p>`;

const sourceNote = (txt) => `<p class="source-note">Source: ${txt}</p>`;

/* ---------------- Home ---------------- */
export function homeView() {
  const L = D.LATEST, y = D.YEARS;
  const gdpPrev = D.GDP_BN_VRD[20];
  const popPrev = D.POP_MID[20];
  const inflPrev = +(((D.CPI_INDEX[20] / D.CPI_INDEX[19]) - 1) * 100).toFixed(2);
  const unempPrev = D.UNEMPLOYMENT[20];
  const lifePrev = D.LIFE_EXPECTANCY[20];
  const gdpPc = Math.round(L.gdp * 1000 / L.pop);
  const gdpPcPrev = Math.round(gdpPrev * 1000 / popPrev);
  return `
  <section class="hero">
    <h1>The state of Verania, ${L.year}</h1>
    <p class="hero-sub">The official annual figures of the Republic of Verania — population ${fmtPop(L.pop)} million,
    a ${fmtNum(L.gdp, 0)} bn veran economy, twenty-two years of continuous series and monthly detail through ${D.MONTHS[23]}.</p>
    <div class="stat-grid">
      ${card('Population', `${L.pop.toFixed(2)}m`, yoyChipUp(L.pop, popPrev, 2), 'mid-year estimate')}
      ${card('GDP (2020 prices)', `${fmtNum(L.gdp, 0)} bn VRD`, yoyChipUp(L.gdp, gdpPrev, 2), 'chained-volume terms')}
      ${card('GDP per person', `${fmtNum(gdpPc, 0)} VRD`, yoyChipUp(gdpPc, gdpPcPrev, 1), `${fmtNum(L.gdp_pc_ppp, 0)} int'l dollars (PPP)`)}
      ${card('Inflation (CPI)', `${L.inflation.toFixed(1)}%`, yoyChip(L.inflation, inflPrev, 1), 'annual average')}
      ${card('Unemployment', `${L.unemployment.toFixed(1)}%`, yoyChip(L.unemployment, unempPrev, 1), 'LFS annual average')}
      ${card('Life expectancy', `${L.life.toFixed(1)} yrs`, yoyChipUp(L.life, lifePrev, 1), 'at birth, both sexes')}
    </div>
  </section>
  <section class="panel">
    <h2>Gross domestic product, 2004–2025</h2>
    <p class="panel-sub">Chained-volume GDP in billions of veran, 2020 reference year. The 2009 trough and the 2020 dip are marked in the commentary below the chart.</p>
    <canvas id="hero-chart" class="chart-lg" aria-label="GDP trend 2004 to 2025"></canvas>
    ${sourceNote('Office for National Accounting (ONA), National Accounts 2025 edition, table 1.1.')}
  </section>
  <section class="panel two-col">
    <div>
      <h2>Where Verania stands</h2>
      <ul class="fact-list">
        <li><strong>Slow growth, steady prices.</strong> Inflation has held between 2% and 4% for nine consecutive years; the policy rate ended 2025 at ${D.LATEST.policy.toFixed(2)}%.</li>
        <li><strong>An ageing mid-size nation.</strong> The 65+ population is ${fmtNum((D.PYRAMID.slice(13).reduce((a, p) => a + p.f + p.m, 0)) / 49.93, 0)}% of the total; the pyramid has visibly narrowed at its base since 2010.</li>
        <li><strong>Open, surplus economy.</strong> The goods-and-services balance has run a surplus every year since 2004, reaching ${D.LATEST.trade.toFixed(1)} bn VRD in 2025.</li>
        <li><strong>Uneven regions.</strong> Centralia produces ${fmtNum((D.REGIONS[0].gdp / L.gdp) * 100, 0)}% of national GDP with ${fmtNum((D.REGIONS[0].pop / (L.pop * 1000)) * 100, 0)}% of the people.</li>
      </ul>
      <p><a class="btn" href="#/economy">Explore the economy →</a> <a class="btn ghost" href="#/explorer">Open the data explorer</a></p>
    </div>
    <div>
      <h2>Latest monthly moves</h2>
      <table class="mini-table">
        <thead><tr><th>Indicator</th><th>${D.MONTHS[23]}</th><th>${D.MONTHS[22]}</th></tr></thead>
        <tbody>
          <tr><td>CPI index</td><td>${D.CPI_MONTHLY[23].toFixed(1)}</td><td>${D.CPI_MONTHLY[22].toFixed(1)}</td></tr>
          <tr><td>Unemployment</td><td>${D.UNEMP_MONTHLY[23].toFixed(1)}%</td><td>${D.UNEMP_MONTHLY[22].toFixed(1)}%</td></tr>
          <tr><td>Trade balance</td><td>${D.TRADE_MONTHLY[23].toFixed(1)} bn</td><td>${D.TRADE_MONTHLY[22].toFixed(1)} bn</td></tr>
          <tr><td>Policy rate</td><td>${D.POLICY_MONTHLY[23].toFixed(2)}%</td><td>${D.POLICY_MONTHLY[22].toFixed(2)}%</td></tr>
        </tbody>
      </table>
      ${sourceNote('ONA Monthly Economic Bulletin, December 2025.')}
    </div>
  </section>
  ${footnote(1, 'All monetary aggregates are in verans (VRD) at constant 2020 prices unless stated. Purchasing-power figures use the 2025 PPP conversion factor of ' + D.PPP_FACTOR + ' VRD per international dollar.')}`;
}

export function mountHome() {
  const c = document.getElementById('hero-chart');
  if (c) lineChart(c, {
    series: [{ label: 'GDP (bn VRD, 2020 prices)', data: D.GDP_BN_VRD }],
    xLabels: D.YEARS.map(String), fill: true, yFormat: v => fmtNum(v, 0),
  });
}

/* ---------------- Population ---------------- */
export function populationView() {
  const pyr = D.PYRAMID;
  const fTotal = pyr.reduce((a, p) => a + p.f, 0);
  const mTotal = pyr.reduce((a, p) => a + p.m, 0);
  return `
  <section class="panel">
    <h1>Population</h1>
    <p class="panel-sub">${fmtPop(D.LATEST.pop)} million residents at mid-2025; growth has slowed to near zero as births fall and the population ages.</p>
    <div class="stat-grid">
      ${card('Urban share', `${D.URBA_SHARE[21].toFixed(1)}%`, yoyChipUp(D.URBA_SHARE[21], D.URBA_SHARE[20], 1), 'population in urban settlements')}
      ${card('Natural change', '+4.1‰', yoyChip(4.9, 5.2, 1), 'births minus deaths, per thousand')}
      ${card('Median age', '43.2 yrs', yoyChipUp(43.2, 42.8, 1), 'both sexes')}
      ${card('Female / male', `${fmtNum((fTotal / 499.3), 1)}% / ${fmtNum((mTotal / 499.3), 1)}%`, null, 'share of total population')}
    </div>
  </section>
  <section class="panel">
    <h2>Age and sex structure, mid-2025</h2>
    <p class="panel-sub">Thousands of persons in each five-year age group. The 80+ band — widened by longevity — now holds more women than men.</p>
    <canvas id="pyramid" class="chart-lg" aria-label="Population pyramid 2025"></canvas>
    ${sourceNote('ONA, Population and Housing Census mid-year estimates, table P-3.')}
  </section>
  <section class="panel two-col">
    <div>
      <h2>Total population, 2004–2025</h2>
      <canvas id="pop-trend" class="chart-md" aria-label="Population trend"></canvas>
    </div>
    <div>
      <h2>Urbanisation, 2004–2025</h2>
      <canvas id="urban-trend" class="chart-md" aria-label="Urbanisation trend"></canvas>
    </div>
  </section>
  <section class="panel">
    <h2>Where people live: population by region</h2>
    <canvas id="region-pop" class="chart-md" aria-label="Population by region"></canvas>
    <p class="panel-sub">The eight statistical regions together hold ${fmtPop(D.LATEST.pop)} million people — regional populations sum exactly to the national total. <a href="#/regions">Compare regions in detail →</a></p>
    ${sourceNote('ONA Regional Statistics 2025, table R-1.')}
  </section>
  ${footnote(2, 'Mid-year estimates blend the 2021 census base with registered births, deaths and migration. The 2020 dip in growth reflects revised migration assumptions.')}`;
}

export function mountPopulation() {
  const pyr = document.getElementById('pyramid');
  if (pyr) pyramidChart(pyr, { groups: D.AGE_GROUPS, female: D.PYRAMID.map(p => p.f), male: D.PYRAMID.map(p => p.m) });
  const pt = document.getElementById('pop-trend');
  if (pt) lineChart(pt, { series: [{ label: 'Population (millions)', data: D.POP_MID, color: PAL.accent }], xLabels: D.YEARS.map(String), fill: true });
  const ut = document.getElementById('urban-trend');
  if (ut) lineChart(ut, { series: [{ label: 'Urban share (%)', data: D.URBA_SHARE, color: PAL.secondary }], xLabels: D.YEARS.map(String), yMin: 0 });
  const rp = document.getElementById('region-pop');
  if (rp) barChart(rp, { labels: D.REGIONS.map(r => r.name), values: D.REGIONS.map(r => r.pop), yFormat: v => fmtNum(v, 0) + 'k' });
}

/* ---------------- Economy ---------------- */
export function economyView() {
  const L = D.LATEST;
  const inflSeries = D.YEARS.slice(1).map((yr, i) => +(((D.CPI_INDEX[i + 1] / D.CPI_INDEX[i]) - 1) * 100).toFixed(2));
  const sectorNames = Object.keys(D.SECTOR_SHARES);
  return `
  <section class="panel">
    <h1>Economy</h1>
    <p class="panel-sub">A ${fmtNum(L.gdp, 0)} bn veran economy growing ${fmtNum(((D.GDP_BN_VRD[21] / D.GDP_BN_VRD[20] - 1) * 100), 1)}% in real terms, with inflation at ${L.inflation.toFixed(1)}% and a ${L.trade.toFixed(1)} bn trade surplus.</p>
    <div class="stat-grid">
      ${card('Real GDP growth', `${((D.GDP_BN_VRD[21] / D.GDP_BN_VRD[20] - 1) * 100).toFixed(1)}%`, yoyChipPPUp((D.GDP_BN_VRD[21] / D.GDP_BN_VRD[20] - 1) * 100, (D.GDP_BN_VRD[20] / D.GDP_BN_VRD[19] - 1) * 100, 1), '2004–2025 average: 4.0%')}
      ${card('Exports', `${fmtNum(D.EXPORTS[21], 0)} bn VRD`, yoyChipUp(D.EXPORTS[21], D.EXPORTS[20], 1), 'goods and services')}
      ${card('Imports', `${fmtNum(D.IMPORTS[21], 0)} bn VRD`, yoyChipUp(D.IMPORTS[21], D.IMPORTS[20], 1), 'goods and services')}
      ${card('Policy rate', `${L.policy.toFixed(2)}%`, yoyChipPPDown(L.policy, D.POLICY_RATE[20], 2), 'end-2025, Verania Central Bank')}
    </div>
  </section>
  <section class="panel">
    <h2>GDP trend, 2004–2025</h2>
    <canvas id="gdp-trend" class="chart-lg" aria-label="GDP trend"></canvas>
    ${sourceNote('ONA National Accounts, table 1.1. Chained-volume terms, 2020 reference year.')}
  </section>
  <section class="panel two-col">
    <div>
      <h2>GDP by sector, 2025</h2>
      <canvas id="sector-donut" class="chart-md" aria-label="GDP by sector"></canvas>
      ${sourceNote('Gross value added shares, ONA table 2.4. Shares are rounded to one decimal and sum to 100%.')}
    </div>
    <div>
      <h2>Inflation and the policy rate</h2>
      <canvas id="infl-chart" class="chart-md" aria-label="Inflation and policy rate"></canvas>
      ${sourceNote('Verania Central Bank, Monetary Policy Report, November 2025.')}
    </div>
  </section>
  <section class="panel two-col">
    <div>
      <h2>Trade balance, 2004–2025</h2>
      <canvas id="trade-chart" class="chart-md" aria-label="Trade balance"></canvas>
      ${sourceNote('Exports minus imports; imports are computed as exports minus balance, so the bars agree exactly with the line series.')}
    </div>
    <div>
      <h2>Prices and purchasing power</h2>
      <table class="mini-table">
        <thead><tr><th></th><th>2024</th><th>2025</th></tr></thead>
        <tbody>
          <tr><td>CPI index (Dec 2020 = 100)</td><td>${D.CPI_INDEX[20].toFixed(1)}</td><td>${D.CPI_INDEX[21].toFixed(1)}</td></tr>
          <tr><td>GDP per person (VRD)</td><td>${fmtNum(Math.round(D.GDP_BN_VRD[20] * 1000 / D.POP_MID[20]), 0)}</td><td>${fmtNum(L.gdp_pc, 0)}</td></tr>
          <tr><td>GDP per person (PPP, int'l $)</td><td>${fmtNum(Math.round(D.GDP_PER_CAPITA_USD(20)), 0)}</td><td>${fmtNum(L.gdp_pc_ppp, 0)}</td></tr>
          <tr><td>PPP factor (VRD per int'l $)</td><td>${D.PPP_CONVERT_RATE[20].toFixed(1)}</td><td>${D.PPP_CONVERT_RATE[21].toFixed(1)}</td></tr>
        </tbody>
      </table>
      ${footnote(3, 'The PPP factor converts verans into international dollars at purchasing power parity; the 2025 factor is ' + D.PPP_FACTOR + '.')}
    </div>
  </section>
  <section class="panel">
    <h2>Monthly CPI and trade balance, 2024–2025</h2>
    <canvas id="monthly-chart" class="chart-md" aria-label="Monthly CPI and trade"></canvas>
    ${sourceNote('ONA Monthly Economic Bulletin, December 2025. The December values close the annual series exactly.')}
  </section>
  ${footnote(1, 'All monetary aggregates are in verans (VRD) at constant 2020 prices unless stated.')}`;
}

export function mountEconomy() {
  const g = document.getElementById('gdp-trend');
  if (g) lineChart(g, { series: [{ label: 'GDP (bn VRD)', data: D.GDP_BN_VRD }], xLabels: D.YEARS.map(String), fill: true, yFormat: v => fmtNum(v, 0) });
  const sd = document.getElementById('sector-donut');
  if (sd) {
    const names = Object.keys(D.SECTOR_SHARES);
    const shares = names.map(k => +D.SECTOR_SHARES[k][21].toFixed(1));
    const sum = shares.reduce((a, b) => a + b, 0);
    shares[shares.length - 1] = +(shares[shares.length - 1] + (100 - sum)).toFixed(1); // absorb rounding
    donutChart(sd, { labels: names, values: shares, centerLabel: 'GVA 2025', centerValue: '100%' });
  }
  const ic = document.getElementById('infl-chart');
  if (ic) {
    const infl = D.YEARS.slice(1).map((yr, i) => +(((D.CPI_INDEX[i + 1] / D.CPI_INDEX[i]) - 1) * 100).toFixed(2));
    dualLineChart(ic, {
      left: { label: 'CPI inflation', data: infl },
      right: { label: 'Policy rate', data: D.POLICY_RATE.slice(1) },
      xLabels: D.YEARS.slice(1).map(String),
      leftLabel: 'CPI inflation %', rightLabel: 'Policy rate %',
    });
  }
  const tc = document.getElementById('trade-chart');
  if (tc) barChart(tc, { labels: D.YEARS.map(String).map(s => s.slice(2)), values: D.TRADE_BALANCE, yFormat: v => v.toFixed(0) });
  const mc = document.getElementById('monthly-chart');
  if (mc) dualLineChart(mc, {
    left: { label: 'CPI index', data: D.CPI_MONTHLY },
    right: { label: 'Trade balance (bn VRD)', data: D.TRADE_MONTHLY },
    xLabels: D.MONTHS.map(m => m.slice(2)),
    leftLabel: 'CPI index', rightLabel: 'Trade balance',
  });
}

/* ---------------- Labour ---------------- */
export function laborView() {
  const L = D.LATEST;
  return `
  <section class="panel">
    <h1>Labour market</h1>
    <p class="panel-sub">Unemployment at ${L.unemployment.toFixed(1)}% sits near its twenty-year low; ${fmtNum(L.participation, 1)}% of the 15+ population participates in the labour force.</p>
    <div class="stat-grid">
      ${card('Unemployment', `${L.unemployment.toFixed(1)}%`, yoyChip(L.unemployment, D.UNEMPLOYMENT[20], 1), 'LFS annual average')}
      ${card('Participation rate', `${L.participation.toFixed(1)}%`, yoyChipUp(L.participation, D.PARTICIPATION[20], 1), 'persons 15+ in labour force')}
      ${card('Median hourly wage', `${L.median_wage.toFixed(2)} VRD`, yoyChipUp(L.median_wage, D.MEDIAN_WAGE[20], 1), 'full-time, nominal')}
      ${card('Employment by sector', `${D.EMPLOYMENT_SHARES.Services[21].toFixed(1)}% services`, null, 'largest employer for 20 years')}
    </div>
  </section>
  <section class="panel">
    <h2>Unemployment rate, 2004–2025</h2>
    <p class="panel-sub">The 2009 jump and the 2020 plateau mirror the GDP troughs on the economy page.</p>
    <canvas id="unemp-trend" class="chart-lg" aria-label="Unemployment trend"></canvas>
    ${sourceNote('ONA Labour Force Survey annual averages, table L-1.')}
  </section>
  <section class="panel two-col">
    <div>
      <h2>Employment by sector, selected years</h2>
      <canvas id="emp-stacked" class="chart-md" aria-label="Employment by sector"></canvas>
      ${sourceNote('Shares of persons employed; each bar sums to 100%.')}
    </div>
    <div>
      <h2>Wages and participation</h2>
      <canvas id="wage-chart" class="chart-md" aria-label="Median wage"></canvas>
      ${sourceNote('Median gross hourly wage, full-time employees (ONA table L-4); participation rate, 15+ (table L-2).')}
    </div>
  </section>
  <section class="panel">
    <h2>Employment shares by year, full series</h2>
    <table class="data-table" id="emp-table">
      <thead><tr><th>Sector</th>${['2004', '2010', '2015', '2020', '2025'].map(y => `<th>${y}</th>`).join('')}</tr></thead>
      <tbody>
        ${Object.keys(D.EMPLOYMENT_SHARES).map(k => `
          <tr><td>${k}</td>${[0, 6, 11, 16, 21].map(i => `<td>${D.EMPLOYMENT_SHARES[k][i].toFixed(1)}%</td>`).join('')}</tr>`).join('')}
        <tr class="total-row"><td>All sectors</td>${[0, 6, 11, 16, 21].map(i => `<td>100.0%</td>`).join('')}</tr>
      </tbody>
    </table>
  </section>
  ${footnote(4, 'Sector shares are rounded independently to one decimal; tiny gaps against 100% are rounding, not missing employment.')}`;
}

export function mountLabor() {
  const u = document.getElementById('unemp-trend');
  if (u) lineChart(u, { series: [{ label: 'Unemployment (%)', data: D.UNEMPLOYMENT, color: PAL.warn }], xLabels: D.YEARS.map(String), fill: true, yMin: 0 });
  const es = document.getElementById('emp-stacked');
  if (es) {
    const idx = [0, 3, 6, 9, 12, 15, 18, 21];
    stackedBarChart(es, {
      labels: idx.map(i => String(D.YEARS[i])),
      series: Object.keys(D.EMPLOYMENT_SHARES).map(k => ({ label: k, data: idx.map(i => D.EMPLOYMENT_SHARES[k][i]) })),
    });
  }
  const wc = document.getElementById('wage-chart');
  if (wc) dualLineChart(wc, {
    left: { label: 'Median wage', data: D.MEDIAN_WAGE },
    right: { label: 'Participation', data: D.PARTICIPATION },
    xLabels: D.YEARS.map(String),
    leftLabel: 'Median wage VRD/hr', rightLabel: 'Participation %',
  });
}

/* ---------------- Education & Health ---------------- */
export function educationView() {
  const L = D.LATEST;
  return `
  <section class="panel">
    <h1>Education &amp; Health</h1>
    <p class="panel-sub">Adult literacy stands at ${D.LITERACY}% and expected schooling at ${D.SCHOOL_YEARS} years; ${D.HOSPITALS_PER_10K[21].toFixed(1)} acute-care hospital beds serve every 10,000 residents.</p>
    <div class="stat-grid">
      ${card('Adult literacy', `${D.LITERACY}%`, yoyChipUp(99.1, 99.0, 1), 'persons 15+, 2025')}
      ${card('Upper-secondary enrolment', `${D.ENROLL_UPPER[21].toFixed(1)}%`, yoyChipUp(D.ENROLL_UPPER[21], D.ENROLL_UPPER[20], 1), 'gross, ages 15–18')}
      ${card('Expected school years', `${D.SCHOOL_YEARS} yrs`, yoyChipUp(13.4, 13.3, 1), 'from age 5')}
      ${card('Hospitals per 10k', `${D.HOSPITALS_PER_10K[21].toFixed(1)}`, yoyChipUp(4.1, 4.0, 1), 'acute-care beds')}
    </div>
  </section>
  <section class="panel two-col">
    <div>
      <h2>Upper-secondary enrolment, 2004–2025</h2>
      <canvas id="enrol-chart" class="chart-md" aria-label="Enrolment trend"></canvas>
      ${sourceNote('ONA Education Statistics, table E-2. Gross enrolment can exceed 100% when students repeat years or enter late.')}
    </div>
    <div>
      <h2>Life expectancy, 2004–2025</h2>
      <canvas id="life-chart" class="chart-md" aria-label="Life expectancy trend"></canvas>
      ${sourceNote('ONA Vital Statistics, table V-5. The 2023 dip marks a severe influenza season.')}
    </div>
  </section>
  <section class="panel">
    <h2>Health infrastructure by region, 2025</h2>
    <canvas id="hosp-chart" class="chart-md" aria-label="Hospitals by region"></canvas>
    <p class="panel-sub">Highland Crest and Ferral Coast remain the hardest regions to staff; Centralia, with the federal teaching hospital network, leads at ${D.REGIONS[0].hospitals.toFixed(1)} per 10,000.</p>
    ${sourceNote('Ministry of Health facility register, 31 December 2025.')}
  </section>
  <section class="panel">
    <h2>Milestones</h2>
    <table class="mini-table">
      <thead><tr><th>Year</th><th>Education</th><th>Health</th></tr></thead>
      <tbody>
        <tr><td>2004</td><td>${D.ENROLL_UPPER[0].toFixed(1)}% enrolment</td><td>${D.HOSPITALS_PER_10K[0].toFixed(1)} hospitals per 10k</td></tr>
        <tr><td>2010</td><td>${D.ENROLL_UPPER[6].toFixed(1)}% enrolment</td><td>${D.HOSPITALS_PER_10K[6].toFixed(1)} hospitals per 10k</td></tr>
        <tr><td>2016</td><td>Literacy passes 98% (${D.LITERACY}% today)</td><td>${D.HOSPITALS_PER_10K[12].toFixed(1)} hospitals per 10k</td></tr>
        <tr><td>2021</td><td>${D.ENROLL_UPPER[17].toFixed(1)}% enrolment</td><td>Life expectancy ${D.LIFE_EXPECTANCY[17].toFixed(1)} yrs</td></tr>
        <tr><td>2025</td><td>${D.ENROLL_UPPER[21].toFixed(1)}% enrolment</td><td>${D.HOSPITALS_PER_10K[21].toFixed(1)} hospitals per 10k</td></tr>
      </tbody>
    </table>
  </section>
  ${footnote(5, 'Enrolment and literacy figures follow the UNESCO Institute for Statistics definitions adopted by ONA in its 2019 methods review.')}`;
}

export function mountEducation() {
  const ec = document.getElementById('enrol-chart');
  if (ec) lineChart(ec, { series: [{ label: 'Gross enrolment (%)', data: D.ENROLL_UPPER, color: PAL.accent }], xLabels: D.YEARS.map(String), yMin: 0 });
  const lc = document.getElementById('life-chart');
  if (lc) lineChart(lc, { series: [{ label: 'Life expectancy (yrs)', data: D.LIFE_EXPECTANCY, color: PAL.primary }], xLabels: D.YEARS.map(String), yMin: 60 });
  const hc = document.getElementById('hosp-chart');
  if (hc) barChart(hc, { labels: D.REGIONS.map(r => r.name), values: D.REGIONS.map(r => r.hospitals), color: PAL.accent, highlight: 0, yFormat: v => v.toFixed(1) });
}

/* ---------------- Regions ---------------- */
export function regionsView() {
  return `
  <section class="panel">
    <h1>Regions</h1>
    <p class="panel-sub">The Republic is divided into eight statistical regions. Regional GDP sums to the national total (${fmtNum(D.LATEST.gdp, 0)} bn VRD); regional populations sum to ${fmtPop(D.LATEST.pop)} million.</p>
    <div class="region-grid" id="region-cards">
      ${D.REGIONS.map((r, i) => `
        <a class="region-card" href="#/region/${r.code}" style="--rc:${r.palette}">
          <span class="region-swatch"></span>
          <span class="region-name">${r.name}</span>
          <span class="region-cap">capital ${r.capital}</span>
          <span class="region-facts">${fmtNum(r.pop, 0)}k people · ${fmtNum(r.gdp, 0)} bn VRD · ${r.unemp.toFixed(1)}% unemployed</span>
        </a>`).join('')}
    </div>
  </section>
  <section class="panel">
    <h2>Compare regions</h2>
    <p class="panel-sub">Pick an indicator to rank the regions; click a card above to open its full profile.</p>
    <label class="inline-label">Indicator
      <select id="region-metric">
        <option value="pop">Population (thousands)</option>
        <option value="gdp" selected>GDP (bn VRD)</option>
        <option value="gdp_pc">GDP per person (k VRD)</option>
        <option value="unemp">Unemployment (%)</option>
        <option value="life">Life expectancy (yrs)</option>
        <option value="density">Density (per km²)</option>
        <option value="hospitals">Hospitals per 10k</option>
      </select>
    </label>
    <canvas id="region-compare" class="chart-md" aria-label="Region comparison"></canvas>
    <div id="region-table-wrap"></div>
    ${sourceNote('ONA Regional Statistics 2025, tables R-1 to R-6.')}
  </section>
  ${footnote(6, 'Regional GDP at constant 2020 prices; the eight regions sum exactly to national GDP of ' + fmtNum(D.LATEST.gdp, 0) + ' bn VRD.')}`;
}

function regionMetric(r, key) {
  if (key === 'gdp_pc') return +(r.gdp * 1000 / r.pop).toFixed(1);
  return r[key];
}

export function mountRegions() {
  const sel = document.getElementById('region-metric');
  const canvas = document.getElementById('region-compare');
  const tableWrap = document.getElementById('region-table-wrap');
  const labels = D.REGIONS.map(r => r.name);
  const draw = () => {
    const key = sel.value;
    const vals = D.REGIONS.map(r => regionMetric(r, key));
    const fmt = key === 'pop' ? v => fmtNum(v, 0) + 'k'
      : key === 'gdp' ? v => fmtNum(v, 0)
      : key === 'gdp_pc' ? v => fmtNum(v, 0) + 'k'
      : v => v.toFixed(1);
    if (canvas) barChart(canvas, { labels, values: vals, yFormat: fmt, horizontal: true });
    const name = sel.options[sel.selectedIndex].text;
    tableWrap.innerHTML = `
      <table class="data-table">
        <thead><tr><th>Region</th><th>${name}</th><th>Share of national</th></tr></thead>
        <tbody>
          ${D.REGIONS.map((r, i) => {
            const share = key === 'gdp' ? r.gdp / D.LATEST.gdp * 100
              : key === 'pop' ? r.pop / (D.LATEST.pop * 1000) * 100 : null;
            return `<tr><td><a href="#/region/${r.code}">${r.name}</a></td><td>${fmt(vals[i])}</td><td>${share === null ? '—' : share.toFixed(1) + '%'}</td></tr>`;
          }).join('')}
        </tbody>
      </table>`;
  };
  if (sel) { sel.addEventListener('change', draw); draw(); }
}

/* ---------------- Region detail ---------------- */
export function regionDetailView(code) {
  const r = D.REGIONS.find(x => x.code === code);
  if (!r) return `<section class="panel"><h1>Region not found</h1><p class="panel-sub"><a href="#/regions">Back to all regions</a></p></section>`;
  const gdpPc = r.gdp * 1000 / r.pop;
  return `
  <section class="panel" style="--rc:${r.palette}">
    <p class="breadcrumb"><a href="#/regions">Regions</a> / ${r.name}</p>
    <h1>${r.name}</h1>
    <p class="panel-sub">Capital ${r.capital}. ${r.share}. ${fmtNum(r.pop, 0)} thousand residents produced ${fmtNum(r.gdp, 0)} bn VRD of GDP in 2025 — ${fmtNum(r.gdp / D.LATEST.gdp * 100, 1)}% of the national economy.</p>
    <div class="stat-grid">
      ${card('Population', `${fmtNum(r.pop, 0)}k`, null, `${(r.pop / 49.93 / 1000 * 100).toFixed(1)}% of national`)}
      ${card('GDP', `${fmtNum(r.gdp, 0)} bn VRD`, null, `${fmtNum(gdpPc, 0)} VRD per person`)}
      ${card('Unemployment', `${r.unemp.toFixed(1)}%`, null, `national ${D.LATEST.unemployment.toFixed(1)}%`)}
      ${card('Life expectancy', `${r.life.toFixed(1)} yrs`, null, `national ${D.LATEST.life.toFixed(1)} yrs`)}
      ${card('Density', `${r.density} per km²`, null, `national 165 per km²`)}
      ${card('Hospitals per 10k', r.hospitals.toFixed(1), null, `national ${D.HOSPITALS_PER_10K[21].toFixed(1)}`)}
    </div>
  </section>
  <section class="panel two-col">
    <div>
      <h2>${r.name} vs the national average</h2>
      <canvas id="region-gauge" class="chart-md" aria-label="Region versus nation"></canvas>
      ${sourceNote('Bars show the region against the national average (=100) for each indicator.')}
    </div>
    <div>
      <h2>Profile</h2>
      <table class="mini-table">
        <tbody>
          <tr><td>Capital</td><td>${r.capital}</td></tr>
          <tr><td>Character</td><td>${r.share}</td></tr>
          <tr><td>Real growth 2025</td><td>${r.growth1.toFixed(1)}%</td></tr>
          <tr><td>GDP per person</td><td>${fmtNum(gdpPc, 0)} VRD (${fmtNum(Math.round(gdpPc / D.PPP_FACTOR), 0)} int'l $)</td></tr>
          <tr><td>Share of national GDP</td><td>${(r.gdp / D.LATEST.gdp * 100).toFixed(1)}%</td></tr>
          <tr><td>Share of national population</td><td>${(r.pop / 49.93 / 1000 * 100).toFixed(1)}%</td></tr>
        </tbody>
      </table>
      <p><a class="btn ghost" href="#/regions">← All regions</a></p>
    </div>
  </section>`;
}

export function mountRegionDetail() {
  const c = document.getElementById('region-gauge');
  if (!c) return;
  const path = location.hash.split('/');
  const code = path[2];
  const r = D.REGIONS.find(x => x.code === code);
  if (!r) return;
  const nat = { unemp: D.LATEST.unemployment, life: D.LATEST.life, hospitals: D.HOSPITALS_PER_10K[21] };
  const metrics = [
    { label: 'Unemployment %', region: r.unemp, nation: nat.unemp },
    { label: 'Life expectancy', region: r.life, nation: nat.life },
    { label: 'Hospitals /10k', region: r.hospitals, nation: nat.hospitals },
  ];
  barChart(c, {
    labels: metrics.map(m => m.label),
    values: metrics.map(m => +(m.region / m.nation * 100).toFixed(0)),
    color: r.palette, yFormat: v => v + '%',
  });
}

/* ---------------- Explorer ---------------- */
export const EXPLORER_SERIES = [
  { id: 'gdp', label: 'GDP (bn VRD, 2020 prices)', data: () => D.GDP_BN_VRD, years: D.YEARS, source: 'ONA National Accounts table 1.1', unit: 'bn VRD' },
  { id: 'pop', label: 'Population (millions)', data: () => D.POP_MID, years: D.YEARS, source: 'ONA Population estimates table P-1', unit: 'millions' },
  { id: 'gdp_pc', label: 'GDP per person (VRD)', data: () => D.YEARS.map((_, i) => Math.round(D.GDP_BN_VRD[i] * 1000 / D.POP_MID[i])), years: D.YEARS, source: 'Derived: GDP ÷ population', unit: 'VRD' },
  { id: 'inflation', label: 'CPI inflation (%)', data: () => D.YEARS.slice(1).map((y, i) => +(((D.CPI_INDEX[i + 1] / D.CPI_INDEX[i]) - 1) * 100).toFixed(2)), years: D.YEARS.slice(1), source: 'ONA CPI table C-1', unit: '%' },
  { id: 'cpi', label: 'CPI index (Dec 2020 = 100)', data: () => D.CPI_INDEX, years: D.YEARS, source: 'ONA CPI table C-1', unit: 'index' },
  { id: 'unemp', label: 'Unemployment rate (%)', data: () => D.UNEMPLOYMENT, years: D.YEARS, source: 'ONA LFS table L-1', unit: '%' },
  { id: 'policy', label: 'Policy rate (%)', data: () => D.POLICY_RATE, years: D.YEARS, source: 'Verania Central Bank', unit: '%' },
  { id: 'life', label: 'Life expectancy (years)', data: () => D.LIFE_EXPECTANCY, years: D.YEARS, source: 'ONA Vital Statistics table V-5', unit: 'years' },
  { id: 'exports', label: 'Exports (bn VRD)', data: () => D.EXPORTS, years: D.YEARS, source: 'ONA Balance of Payments table T-1', unit: 'bn VRD' },
  { id: 'imports', label: 'Imports (bn VRD)', data: () => D.IMPORTS, years: D.YEARS, source: 'ONA Balance of Payments table T-1', unit: 'bn VRD' },
  { id: 'trade', label: 'Trade balance (bn VRD)', data: () => D.TRADE_BALANCE, years: D.YEARS, source: 'ONA Balance of Payments table T-1', unit: 'bn VRD' },
  { id: 'urban', label: 'Urban share of population (%)', data: () => D.URBA_SHARE, years: D.YEARS, source: 'ONA Population estimates table P-4', unit: '%' },
  { id: 'participation', label: 'Labour force participation (%)', data: () => D.PARTICIPATION, years: D.YEARS, source: 'ONA LFS table L-2', unit: '%' },
  { id: 'wage', label: 'Median hourly wage (VRD)', data: () => D.MEDIAN_WAGE, years: D.YEARS, source: 'ONA LFS table L-4', unit: 'VRD/hr' },
  { id: 'enrol', label: 'Upper-secondary enrolment (%)', data: () => D.ENROLL_UPPER, years: D.YEARS, source: 'ONA Education table E-2', unit: '%' },
  { id: 'hospitals', label: 'Hospitals per 10,000 people', data: () => D.HOSPITALS_PER_10K, years: D.YEARS, source: 'Ministry of Health register', unit: 'per 10k' },
  { id: 'ppp', label: 'PPP conversion factor (VRD per int\'l $)', data: () => D.PPP_CONVERT_RATE, years: D.YEARS, source: 'Verania Central Bank PPP series', unit: 'VRD' },
  { id: 'gdp_pc_ppp', label: 'GDP per person (international $)', data: () => D.YEARS.map((_, i) => Math.round(D.GDP_BN_VRD[i] * 1000 / D.POP_MID[i] / D.PPP_CONVERT_RATE[i])), years: D.YEARS, source: 'Derived: GDP ÷ population ÷ PPP factor', unit: "int'l $" },
];

export function explorerView() {
  const saved = prefs();
  return `
  <section class="panel">
    <h1>Data explorer</h1>
    <p class="panel-sub">Every national series on one page. Choose an indicator and a year range, then switch between chart types; download the visible slice as CSV. Your choices are remembered on this device.</p>
    <div class="explorer-controls">
      <label class="inline-label">Indicator
        <select id="ex-indicator">
          ${EXPLORER_SERIES.map(s => `<option value="${s.id}" ${saved.indicator === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
        </select>
      </label>
      <label class="inline-label">From <span id="ex-from-label" class="mono"></span>
        <input type="range" id="ex-from" min="0" max="21" value="${saved.from ?? 0}">
      </label>
      <label class="inline-label">To <span id="ex-to-label" class="mono"></span>
        <input type="range" id="ex-to" min="0" max="21" value="${saved.to ?? 21}">
      </label>
      <div class="seg" id="ex-kind">
        <button data-kind="line" class="${saved.kind === 'pie' ? '' : 'active'}">Line</button>
        <button data-kind="bar" class="${saved.kind === 'bar' ? 'active' : ''}">Bars</button>
        <button data-kind="pie" class="${saved.kind === 'pie' ? 'active' : ''}">Share of range</button>
      </div>
      <button class="btn" id="ex-csv">⬇ Download CSV</button>
      <button class="btn ghost" id="ex-reset">Reset view</button>
    </div>
    <canvas id="ex-chart" class="chart-lg" aria-label="Selected series chart"></canvas>
    <div id="ex-meta" class="ex-meta"></div>
    <div id="ex-table-wrap"></div>
    ${sourceNote('Each series names its own source table; see the About page for the methodology summary.')}
  </section>`;
}

export function mountExplorer() {
  const sel = document.getElementById('ex-indicator');
  const from = document.getElementById('ex-from');
  const to = document.getElementById('ex-to');
  const canvas = document.getElementById('ex-chart');
  const tableWrap = document.getElementById('ex-table-wrap');
  const meta = document.getElementById('ex-meta');
  const fromLabel = document.getElementById('ex-from-label');
  const toLabel = document.getElementById('ex-to-label');
  const kindBtns = Array.from(document.querySelectorAll('#ex-kind button'));
  let kind = kindBtns.find(b => b.classList.contains('active'))?.dataset.kind || 'line';

  const getSeries = () => EXPLORER_SERIES.find(s => s.id === sel.value);
  const slice = () => {
    const s = getSeries();
    const a = Math.min(+from.value, +to.value), b = Math.max(+from.value, +to.value);
    return { s, a, b, years: s.years.slice(a, b + 1), data: s.data().slice(a, b + 1) };
  };

  const draw = () => {
    const { s, a, b, years, data } = slice();
    fromLabel.textContent = String(years[0]);
    toLabel.textContent = String(years[years.length - 1]);
    from.max = to.max = String(s.years.length - 1);
    meta.innerHTML = `<strong>${s.label}</strong> · unit ${s.unit} · ${years.length} observations · Source: ${s.source}`;
    const labels = years.map(String);
    if (kind === 'pie') {
      const total = data.reduce((x, y) => x + y, 0) || 1;
      // split the range into 4 equal buckets of the sum
      const per = Math.max(1, Math.floor(data.length / 4));
      const buckets = [];
      for (let i = 0; i < data.length; i += per) {
        buckets.push({ label: `${years[i]}${i + per - 1 < data.length ? '–' + years[Math.min(i + per - 1, data.length - 1)] : ''}`, value: +data.slice(i, i + per).reduce((x, y) => x + y, 0).toFixed(1) });
      }
      donutChart(canvas, { labels: buckets.map(x => x.label), values: buckets.map(x => x.value), centerLabel: 'sum over range', centerValue: fmtNum(total, 0) });
    } else if (kind === 'bar') {
      barChart(canvas, { labels, values: data, yFormat: v => fmtNum(v, 1) });
    } else {
      lineChart(canvas, { series: [{ label: s.label, data }], xLabels: labels, fill: true, yFormat: v => fmtNum(v, 1) });
    }
    tableWrap.innerHTML = `
      <table class="data-table ex-table">
        <thead><tr><th>Year</th><th>${s.label}</th></tr></thead>
        <tbody>${years.map((y, i) => `<tr><td>${y}</td><td>${fmtNum(data[i], 2)}</td></tr>`).join('')}</tbody>
      </table>`;
    prefs({ indicator: sel.value, from: +from.value, to: +to.value, kind });
  };

  const doExport = () => {
    const { s, years, data } = slice();
    const blob = new Blob([csvFor(s, years, data)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verania-${s.id}-${years[0]}-${years[years.length - 1]}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  sel.addEventListener('change', draw);
  from.addEventListener('input', draw);
  to.addEventListener('input', draw);
  kindBtns.forEach(b => b.addEventListener('click', () => {
    kindBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    kind = b.dataset.kind;
    draw();
  }));
  document.getElementById('ex-csv').addEventListener('click', doExport);
  document.getElementById('ex-reset').addEventListener('click', () => {
    from.value = 0; to.value = 21;
    kindBtns.forEach((x, i) => x.classList.toggle('active', i === 0));
    kind = 'line';
    draw();
  });
  draw();
}

/* ---------------- About ---------------- */
export function aboutView() {
  return `
  <section class="panel">
    <h1>About StatVerania</h1>
    <p class="panel-sub">StatVerania is the public statistics portal of the Republic of Verania. It publishes the national accounts, demographic, labour, education and health series that the Office for National Accounting (ONA) and its partner agencies collect, in one browsable place.</p>
  </section>
  <section class="panel two-col">
    <div>
      <h2>Methodology in brief</h2>
      <ul class="fact-list">
        <li><strong>National accounts.</strong> GDP is compiled under the 2010 Verania System of National Accounts, chained-volume terms with a 2020 reference year. Regional GDP is summed to the national total without residual adjustment.</li>
        <li><strong>Prices.</strong> The consumer price index was rebased so that December 2020 equals 100; annual inflation is the December-to-December index ratio. Monthly detail for 2024–2025 closes exactly on the annual index.</li>
        <li><strong>Labour.</strong> The Labour Force Survey covers 28,000 households each quarter; annual figures are the average of the four quarters. Imports are derived as exports minus the published balance, so the trade tables always reconcile.</li>
        <li><strong>Population.</strong> Mid-year estimates use the 2021 census base, rolled forward with registered vital events and migration. The age pyramid sums to the published national total of 49,930 thousand.</li>
      </ul>
    </div>
    <div>
      <h2>Revisions and quality</h2>
      <ul class="fact-list">
        <li>Annual figures are revised once, in the September edition of each publication, and marked "provisional" for their first year.</li>
        <li>Regional series follow the same methods as national ones; no regional figure is grossed or rebased separately.</li>
        <li>Where shares are rounded to one decimal, totals may differ from 100% by at most 0.1 percentage point; these gaps are rounding, never missing data.</li>
      </ul>
      <h2>Contact</h2>
      <p>Office for National Accounting, Republic of Verania.<br>Statistics enquiries: statistics@ona.gov.vr · Press: press@ona.gov.vr</p>
    </div>
  </section>
  <section class="panel">
    <h2>Colophon</h2>
    <p class="panel-sub">This site is a static single-page application: no framework, no external fonts, no network requests after the first load. Charts are drawn directly on canvas by the site's own <code>charts.js</code>. UI preferences (explorer indicator, year range, chart type) are stored in your browser's localStorage and never leave it.</p>
    <p class="panel-sub mono">Last updated: 27 November 2026 · Data vintage: December 2025 · Site edition 4.2</p>
  </section>`;
}
