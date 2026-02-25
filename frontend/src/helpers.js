// helpers.js
// Simple utility functions used across components

// Get the average of a numeric field from an array of records
export function getAvg(records, field) {
  const values = records
    .map(r => Number(r[field]))
    .filter(v => !isNaN(v) && v > 0);
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// Get the max value of a field
export function getMax(records, field) {
  const values = records.map(r => Number(r[field])).filter(v => !isNaN(v) && v > 0);
  return values.length ? Math.max(...values) : 0;
}

// Get the median of a field
export function getMedian(records, field) {
  const values = records
    .map(r => Number(r[field]))
    .filter(v => !isNaN(v) && v > 0)
    .sort((a, b) => a - b);
  if (!values.length) return 0;
  const mid = Math.floor(values.length / 2);
  return values.length % 2 === 0
    ? +((values[mid - 1] + values[mid]) / 2).toFixed(1)
    : values[mid];
}

// Count how many unique values exist for a field
export function countUnique(records, field) {
  return new Set(records.map(r => r[field]).filter(Boolean)).size;
}

// Find the most common value for a field
export function getMostCommon(records, field) {
  const freq = {};
  records.forEach(r => {
    if (r[field]) freq[r[field]] = (freq[r[field]] || 0) + 1;
  });
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] || "—";
}

// Group records by year (handles both end_year and start_year, both stored as strings)
export function groupByYear(records) {
  const byYear = {};
  records.forEach(r => {
    // Try end_year first, fall back to start_year
    const rawYear = r.end_year || r.start_year;
    if (!rawYear || rawYear === "") return;

    const year = parseInt(String(rawYear).trim(), 10);
    if (isNaN(year) || year < 2010 || year > 2055) return;

    if (!byYear[year]) byYear[year] = [];
    byYear[year].push(r);
  });
  // Return sorted array of { year, records }
  return Object.keys(byYear)
    .map(y => ({ year: Number(y), records: byYear[y] }))
    .sort((a, b) => a.year - b.year);
}

// Standard Chart.js tooltip style (dark theme)
export const tooltipStyle = {
  backgroundColor: "#1e2235",
  borderColor: "#2a2d3e",
  borderWidth: 1,
  titleColor: "#e2e8f0",
  bodyColor: "#9ca3af",
  padding: 12,
};

// Standard grid line color for charts
export const gridColor = "rgba(255,255,255,0.05)";
