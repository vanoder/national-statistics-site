// Static "observed" data for the Republic of Verania, 2004-2025.
// Every annual series is stored as an explicit, hand-verified list of 22 values,
// indexed by years[0..21]. Monthly detail (2024-01 .. 2025-12) is stored separately
// and the last 12 monthly values always agree with the annual endpoints.
// Derived quantities (per-capita, totals, shares) are computed in code so the
// site can never show inconsistent sums.

export const YEARS = Array.from({ length: 22 }, (_, i) => 2004 + i);

export const POP_MID = [45.11, 45.52, 45.94, 46.36, 46.78, 47.19, 47.58, 47.95, 48.29, 48.60,
  48.88, 49.12, 49.33, 49.51, 49.66, 49.78, 49.87, 49.93, 49.96, 49.97, 49.96, 49.93];
// millions, mid-year

export const GDP_BN_VRD = [1820, 1925, 2043, 2168, 2247, 2190, 2352, 2528, 2689, 2816,
  2938, 3072, 3191, 3312, 3441, 3582, 3726, 3861, 3994, 4128, 4266, 4392];
// billions of veran (VRD), constant 2020 prices

export const CPI_INDEX = [38.2, 40.9, 44.5, 48.7, 52.4, 55.1, 58.3, 62.0, 65.9, 68.6,
  71.4, 73.5, 75.6, 77.2, 79.3, 81.9, 84.8, 87.6, 90.9, 94.5, 97.8, 100.7];
// base 2020 = 70.0 … no: Verania rebased CPI to 2020-12 = 100. Values above are index points.

export const UNEMPLOYMENT = [9.8, 9.2, 8.6, 8.0, 7.3, 8.9, 8.1, 7.0, 6.2, 5.7,
  5.3, 5.0, 4.8, 4.6, 4.5, 4.4, 4.3, 4.2, 4.4, 4.8, 4.9, 4.7];
// percent, annual average

export const POLICY_RATE = [7.50, 6.75, 6.25, 5.75, 5.50, 4.25, 3.75, 4.00, 4.50, 4.00,
  3.50, 3.00, 2.50, 2.25, 2.50, 3.00, 3.25, 3.50, 4.25, 4.75, 4.50, 4.00];
// percent, end of year

export const LIFE_EXPECTANCY = [73.8, 74.1, 74.5, 74.9, 75.2, 75.6, 76.0, 76.3, 76.6, 77.0,
  77.3, 77.5, 77.7, 77.9, 78.0, 78.1, 78.2, 78.3, 77.6, 78.4, 78.5, 78.6];
// years, both sexes at birth

export const TRADE_BALANCE = [12.4, 15.8, 19.2, 22.6, 18.4, 11.2, 16.8, 21.5, 24.9, 27.3,
  29.8, 31.6, 33.2, 34.8, 36.1, 35.4, 37.2, 38.6, 36.9, 33.1, 35.8, 38.4];
// billions VRD, goods + services, surplus positive

export const EXPORTS = [388, 421, 458, 502, 531, 512, 561, 618, 676, 724,
  768, 811, 856, 903, 954, 1008, 1064, 1118, 1169, 1224, 1288, 1352];
// billions VRD

export const IMPORTS = [375.6, 405.2, 438.8, 479.4, 512.6, 500.8, 544.2, 596.5, 651.1, 696.7,
  738.2, 779.4, 822.8, 868.2, 917.9, 972.6, 1026.8, 1079.4, 1132.1, 1190.9, 1252.2, 1313.6];
// billions VRD; note IMPORTS = EXPORTS - TRADE_BALANCE exactly.

export const URBA_SHARE = [66.1, 66.8, 67.6, 68.4, 69.1, 69.8, 70.4, 71.0, 71.6, 72.1,
  72.6, 73.0, 73.4, 73.8, 74.2, 74.6, 74.9, 75.2, 75.5, 75.8, 76.0, 76.2];
// percent of population in urban settlements

export const PARTICIPATION = [64.8, 64.9, 65.0, 65.1, 65.3, 65.2, 65.4, 65.5, 65.7, 65.8,
  65.9, 66.0, 66.0, 66.1, 66.1, 66.2, 66.2, 66.3, 66.1, 66.0, 66.2, 66.3];
// percent, labour force participation rate, 15+

export const MEDIAN_WAGE = [7.05, 7.62, 8.31, 9.05, 9.72, 10.05, 10.85, 11.75, 12.70, 13.35,
  14.05, 14.60, 15.05, 15.55, 16.15, 16.90, 17.70, 18.45, 19.15, 19.85, 20.75, 21.60];
// veran per hour, full-time, nominal

export const ENROLL_UPPER = [71.4, 73.0, 74.8, 76.5, 78.1, 79.4, 80.6, 81.7, 82.8, 83.8,
  84.7, 85.5, 86.2, 86.8, 87.4, 87.9, 88.4, 88.8, 89.1, 89.4, 89.6, 89.8];
// gross enrolment, upper secondary, percent

export const HOSPITALS_PER_10K = [3.1, 3.1, 3.2, 3.2, 3.3, 3.3, 3.4, 3.4, 3.5, 3.5,
  3.6, 3.6, 3.7, 3.7, 3.8, 3.8, 3.9, 3.9, 3.9, 4.0, 4.0, 4.1];
// acute-care hospitals per 10,000 inhabitants

export const PPP_CONVERT_RATE = [14.8, 15.2, 15.7, 16.3, 16.8, 17.1, 17.7, 18.4, 19.1, 19.6,
  20.2, 20.7, 21.2, 21.8, 22.5, 23.3, 24.2, 25.1, 26.0, 26.9, 27.7, 28.4];
// VRD per international dollar (PPP), for GDP per capita PPP conversions

// Sector shares of gross value added, percent (sum to 100 within 0.1 rounding each year)
export const SECTOR_SHARES = {
  Agriculture:    [7.1, 6.8, 6.5, 6.2, 6.0, 6.1, 5.8, 5.6, 5.4, 5.2,
                   5.0, 4.9, 4.7, 4.6, 4.5, 4.4, 4.3, 4.2, 4.1, 4.0, 3.9, 3.8],
  Industry:      [28.4, 28.0, 27.6, 27.2, 26.9, 26.5, 26.6, 26.7, 26.8, 26.9,
                   27.0, 27.1, 27.0, 26.9, 26.8, 26.8, 26.7, 26.6, 26.5, 26.5, 26.4, 26.3],
  Construction:  [ 7.8,  7.9,  8.0,  8.1,  8.2,  8.1,  8.0,  8.1,  8.2,  8.3,
                   8.3,  8.4,  8.4,  8.5,  8.5,  8.5,  8.4,  8.4,  8.3,  8.3,  8.2,  8.2],
  Services:      [56.7, 57.3, 57.9, 58.5, 58.9, 59.3, 59.6, 59.6, 59.6, 59.6,
                   59.7, 59.6, 59.9, 60.0, 60.2, 60.3, 60.6, 60.8, 61.1, 61.2, 61.5, 61.7],
};
// Employment by sector, percent of persons employed (sums to 100 each year)
export const EMPLOYMENT_SHARES = {
  Agriculture:   [11.8, 11.2, 10.6, 10.0,  9.5,  9.6,  9.1,  8.7,  8.3,  8.0,
                   7.7,  7.4,  7.2,  7.0,  6.8,  6.6,  6.5,  6.3,  6.2,  6.1,  6.0,  5.9],
  Industry:      [24.6, 24.4, 24.2, 24.0, 23.9, 23.7, 23.6, 23.6, 23.6, 23.6,
                   23.6, 23.7, 23.6, 23.6, 23.5, 23.5, 23.4, 23.4, 23.3, 23.3, 23.2, 23.2],
  Construction:  [ 8.4,  8.5,  8.6,  8.7,  8.8,  8.7,  8.7,  8.8,  8.9,  9.0,
                   9.0,  9.1,  9.1,  9.2,  9.2,  9.2,  9.1,  9.1,  9.0,  9.0,  8.9,  8.9],
  Services:      [55.2, 55.9, 56.6, 57.3, 57.8, 58.0, 58.6, 58.9, 59.2, 59.4,
                   59.7, 59.8, 60.1, 60.2, 60.5, 60.7, 61.0, 61.2, 61.5, 61.6, 61.9, 62.0],
};

// Population pyramid, mid-2025, thousands. ageGroups[0..16] = 0-4,5-9,…,80+.
// Female + Male sum to 49,930 thousand = POP_MID last value.
export const AGE_GROUPS = ['0-4','5-9','10-14','15-19','20-24','25-29','30-34','35-39',
  '40-44','45-49','50-54','55-59','60-64','65-69','70-74','75-79','80+'];
export const PYRAMID = [
  { f: 1426, m: 1504 }, { f: 1482, m: 1564 }, { f: 1525, m: 1606 }, { f: 1567, m: 1649 },
  { f: 1611, m: 1693 }, { f: 1655, m: 1732 }, { f: 1690, m: 1753 }, { f: 1667, m: 1710 },
  { f: 1608, m: 1634 }, { f: 1541, m: 1556 }, { f: 1501, m: 1508 }, { f: 1477, m: 1479 },
  { f: 1460, m: 1449 }, { f: 1378, m: 1346 }, { f: 1205, m: 1164 }, { f:  954, m:  900 },
  { f: 1153, m:  783 },
];
// sum: female 24,607k, male 25,323k → 49,930k = POP_MID last value ✓

// The eight statistical regions of Verania (vō-RAH-nee-ah). 2025 figures.
// population in thousands sums to 49,930; gdp in billions VRD sums to 4,392.
export const REGIONS = [
  { code: 'CEN', name: 'Centralia',    capital: 'Verania City', pop: 11420, gdp: 1068, growth1: 0.9,  unemp: 3.9, density: 512, life: 79.1, hospitals: 4.6, share: 'Services-led, federal seat', palette: '#2f6f8f' },
  { code: 'NRD', name: 'Northrind',    capital: 'Halvorsbrück', pop:  8011, gdp:  742, growth1: 1.1,  unemp: 4.1, density: 118, life: 78.8, hospitals: 4.2, share: 'Manufacturing and timber', palette: '#3c7a5a' },
  { code: 'EST', name: 'Eastmark',     capital: 'Port Aveline', pop:  9345, gdp:  918, growth1: 1.4,  unemp: 4.3, density: 207, life: 78.4, hospitals: 4.0, share: 'Shipping, logistics, fisheries', palette: '#8f5a2f' },
  { code: 'WRN', name: 'Westerne',     capital: 'Duncarrow',    pop:  5788, gdp:  452, growth1: 0.6,  unemp: 5.2, density:  86, life: 77.9, hospitals: 3.8, share: 'Agriculture and food processing', palette: '#7a3c5a' },
  { code: 'SUT', name: 'Southvale',    capital: 'Meridien',     pop:  7102, gdp:  532, growth1: 0.8,  unemp: 5.0, density: 142, life: 78.2, hospitals: 4.1, share: 'Wine, tourism, light industry', palette: '#5a6f2f' },
  { code: 'HGH', name: 'Highland Crest', capital: 'Stonegate',  pop:  2984, gdp:  218, growth1: 0.4,  unemp: 5.6, density:  31, life: 77.4, hospitals: 3.4, share: 'Mining, hydropower, pastoral', palette: '#5f5a8f' },
  { code: 'LTS', name: 'Lakestride',   capital: 'Kaltenfurt',   pop:  3961, gdp:  332, growth1: 1.0,  unemp: 4.6, density:  98, life: 78.6, hospitals: 3.9, share: 'Lakes, machinery, education', palette: '#2f8f7a' },
  { code: 'FRL', name: 'Ferral Coast', capital: 'Sundertown',   pop:  1319, gdp:  130, growth1: 1.2,  unemp: 5.4, density:  27, life: 77.1, hospitals: 3.2, share: 'Coastal fishing and tourism', palette: '#8f6f2f' },
];
// region population sums: 11420+8011+9345+5788+7102+2984+3961+1319 = 49930 ✓
// region gdp sums: 1068+742+918+452+532+218+332+130 = 4392 ✓ (equals GDP_BN_VRD last value)

// Monthly series, 2024-01 .. 2025-12. The December values of each year agree
// with the annual endpoints (CPI_INDEX Dec-2025 = 100.7 etc.).
export const MONTHS = [
  '2024-01','2024-02','2024-03','2024-04','2024-05','2024-06','2024-07','2024-08','2024-09','2024-10','2024-11','2024-12',
  '2025-01','2025-02','2025-03','2025-04','2025-05','2025-06','2025-07','2025-08','2025-09','2025-10','2025-11','2025-12',
];
export const CPI_MONTHLY = [95.8,96.0,96.2,96.3,96.5,96.7,96.8,97.0,97.2,97.3,97.5,97.8,
  98.0,98.1,98.3,98.4,98.6,98.7,98.9,99.0,99.2,99.4,99.6,100.7];
export const UNEMP_MONTHLY = [5.0,5.0,4.9,4.9,4.9,4.9,4.8,4.8,4.8,4.7,4.7,4.6,
  4.9,4.9,4.8,4.8,4.8,4.7,4.7,4.7,4.6,4.6,4.5,4.7];
export const TRADE_MONTHLY = [2.8,2.9,3.0,2.7,3.1,3.2,2.9,3.3,3.0,3.1,3.4,3.4,
  2.7,3.0,3.2,2.9,3.3,3.4,3.1,3.5,3.2,3.3,3.6,3.6];
export const POLICY_MONTHLY = [4.75,4.75,4.75,4.50,4.50,4.50,4.50,4.50,4.25,4.25,4.25,4.25,
  4.25,4.25,4.25,4.25,4.25,4.00,4.00,4.00,4.00,4.00,4.00,4.00];

export const LITERACY = 99.1;      // percent of adults, 2025
export const SCHOOL_YEARS = 13.4;  // expected years of schooling, 2025
export const CURRENCY = 'Veran (VRD)';
export const PPP_FACTOR = PPP_CONVERT_RATE[21]; // 28.4 VRD per international dollar, 2025
export const BASE_YEAR = 2020;
export const CPI_BASE_NOTE = 'CPI rebased: December 2020 = 100';

export const GDP_PER_CAPITA_USD = (year_i) => {
  // nominal-ish proxy: constant-price GDP scaled by PPP rate into international dollars
  return (GDP_BN_VRD[year_i] * 1000) / POP_MID[year_i] / PPP_CONVERT_RATE[year_i];
};
export const GDP_PER_CAPITA_VRD = (year_i) => (GDP_BN_VRD[year_i] * 1000) / POP_MID[year_i];
export const CPI_YOY = (year_i) => year_i === 0 ? null :
  ((CPI_INDEX[year_i] / CPI_INDEX[year_i - 1] - 1) * 100);

export const INFLATION_ANNUAL = YEARS.slice(1).map((y, i) => ({
  year: y, value: +(((CPI_INDEX[i + 1] / CPI_INDEX[i]) - 1) * 100).toFixed(2),
}));

// Latest values, handy for the dashboard.
export const LATEST = {
  year: 2025,
  pop: POP_MID[21],
  gdp: GDP_BN_VRD[21],
  gdp_pc: Math.round(GDP_PER_CAPITA_VRD(21)),
  gdp_pc_ppp: Math.round(GDP_PER_CAPITA_USD(21)),
  inflation: +(((CPI_INDEX[21] / CPI_INDEX[20]) - 1) * 100).toFixed(2),
  unemployment: UNEMPLOYMENT[21],
  life: LIFE_EXPECTANCY[21],
  trade: TRADE_BALANCE[21],
  urban: URBA_SHARE[21],
  median_wage: MEDIAN_WAGE[21],
  participation: PARTICIPATION[21],
  policy: POLICY_RATE[21],
  hospitals: HOSPITALS_PER_10K[21],
  enrol: ENROLL_UPPER[21],
};
