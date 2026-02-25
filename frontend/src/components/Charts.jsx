// Charts.jsx
// All charts in one file — easier to read and modify.
// Each chart is its own function that returns a JSX card.
// Data prep happens inside each function using useMemo for performance.

import React, { useMemo } from "react";
import {
  Bar, Line, Scatter, Doughnut, Radar,
} from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, RadialLinearScale,
  BarElement, PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from "chart.js";

import { getAvg, groupByYear, tooltipStyle, gridColor } from "../helpers";

// Register ALL chart types once
ChartJS.register(
  CategoryScale, LinearScale, RadialLinearScale,
  BarElement, PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

// ─── Color palette ───
const COLORS = [
  "#6C63FF", "#FF6B6B", "#43D9AD", "#FFB547", "#38BDF8",
  "#A78BFA", "#FB923C", "#34D399", "#F472B6", "#60A5FA",
  "#FBBF24", "#4ADE80", "#f87171", "#818CF8", "#2DD4BF",
];

// ─── Reusable card wrapper ───
function ChartCard({ title, note, children }) {
  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h3 className="chart-title">{title}</h3>
        {note && <p className="chart-note">{note}</p>}
      </div>
      <div className="chart-body">{children}</div>
    </div>
  );
}

// Axis style helpers
function xAxis(label) {
  return {
    ticks: { color: "#9ca3af", font: { size: 11 } },
    grid: { color: gridColor },
    border: { color: "#2a2d3e" },
    ...(label ? { title: { display: true, text: label, color: "#6b7280", font: { size: 11 } } } : {}),
  };
}
function yAxis(label) {
  return {
    ticks: { color: "#9ca3af", font: { size: 11 } },
    grid: { color: gridColor },
    border: { color: "#2a2d3e" },
    ...(label ? { title: { display: true, text: label, color: "#6b7280", font: { size: 11 } } } : {}),
  };
}

// ════════════════════════════════════════════════════════
// CHART 1: Avg Intensity by Region (uses server analytics)
// ════════════════════════════════════════════════════════
function RegionIntensityChart({ regionData }) {
  const sorted = [...(regionData || [])].sort((a, b) => b.avgIntensity - a.avgIntensity);

  const data = {
    labels: sorted.map(d => d._id),
    datasets: [{
      label: "Avg Intensity",
      data: sorted.map(d => +d.avgIntensity.toFixed(2)),
      backgroundColor: COLORS.map(c => c + "cc"),
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  return (
    <ChartCard title="Avg Intensity by Region" note="From server analytics endpoint">
      <Bar
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tooltipStyle },
          scales: { x: xAxis(), y: yAxis("Avg Intensity") },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 2: Top 15 Topics (uses server analytics)
// ════════════════════════════════════════════════════════
function TopicChart({ topicData }) {
  const top15 = [...(topicData || [])].sort((a, b) => b.count - a.count).slice(0, 15);

  const data = {
    labels: top15.map(d => d._id),
    datasets: [{
      label: "Records",
      data: top15.map(d => d.count),
      backgroundColor: COLORS.slice(0, top15.length).map(c => c + "cc"),
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  return (
    <ChartCard title="Top 15 Topics" note="By record count">
      <Bar
        data={data}
        options={{
          indexAxis: "y",                          // horizontal bars
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tooltipStyle },
          scales: { x: xAxis("Records"), y: yAxis() },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 3: Year Trend — Count + Avg Intensity + Likelihood + Relevance
// BUG FIX: year fields are strings ("2016"), handled in groupByYear helper
// ════════════════════════════════════════════════════════
function YearTrendChart({ records }) {
  const yearGroups = useMemo(() => groupByYear(records), [records]);

  const labels = yearGroups.map(g => g.year);
  const counts = yearGroups.map(g => g.records.length);
  const avgIntensity  = yearGroups.map(g => +getAvg(g.records, "intensity").toFixed(1));
  const avgLikelihood = yearGroups.map(g => +getAvg(g.records, "likelihood").toFixed(1));
  const avgRelevance  = yearGroups.map(g => +getAvg(g.records, "relevance").toFixed(1));

  const data = {
    labels,
    datasets: [
      {
        label: "Record Count",
        data: counts,
        borderColor: "#6C63FF",
        backgroundColor: "rgba(108,99,255,0.12)",
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        yAxisID: "yLeft",        // left axis for count
      },
      {
        label: "Avg Intensity",
        data: avgIntensity,
        borderColor: "#FF6B6B",
        backgroundColor: "transparent",
        tension: 0.4,
        pointRadius: 4,
        borderDash: [5, 3],
        yAxisID: "yRight",       // right axis for scores
      },
      {
        label: "Avg Likelihood",
        data: avgLikelihood,
        borderColor: "#43D9AD",
        backgroundColor: "transparent",
        tension: 0.4,
        pointRadius: 4,
        yAxisID: "yRight",
      },
      {
        label: "Avg Relevance",
        data: avgRelevance,
        borderColor: "#FFB547",
        backgroundColor: "transparent",
        tension: 0.4,
        pointRadius: 4,
        borderDash: [3, 3],
        yAxisID: "yRight",
      },
    ],
  };

  return (
    <ChartCard
      title="Multi-Metric Trends by Year"
      note={`${labels.length} years with data (${labels[0]}–${labels[labels.length - 1] || ""})`}
    >
      <Line
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { labels: { color: "#9ca3af", font: { size: 11 }, boxWidth: 12, padding: 12 } },
            tooltip: tooltipStyle,
          },
          scales: {
            x: xAxis("Year"),
            yLeft: {
              ...yAxis("Record Count"),
              position: "left",
              ticks: { color: "#6C63FF" },
            },
            yRight: {
              ...yAxis("Score"),
              position: "right",
              ticks: { color: "#FF6B6B" },
              grid: { drawOnChartArea: false },  // don't draw grid lines for right axis
            },
          },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 4: Country Intensity — Top 15 countries by avg intensity
// ════════════════════════════════════════════════════════
function CountryChart({ records }) {
  const countryData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      if (!r.country || !r.intensity) return;
      if (!map[r.country]) map[r.country] = [];
      map[r.country].push(Number(r.intensity));
    });
    return Object.entries(map)
      .map(([country, vals]) => ({
        country,
        avg: +(vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1),
      }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 15);
  }, [records]);

  const data = {
    labels: countryData.map(d => d.country),
    datasets: [{
      label: "Avg Intensity",
      data: countryData.map(d => d.avg),
      backgroundColor: countryData.map((_, i) => `hsla(${165 + i * 7}, 60%, 55%, 0.8)`),
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  return (
    <ChartCard title="Top 15 Countries by Avg Intensity" note="Computed from filtered records">
      <Bar
        data={data}
        options={{
          indexAxis: "y",
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tooltipStyle },
          scales: { x: xAxis("Avg Intensity"), y: yAxis() },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 5: Likelihood vs Relevance Scatter
// ════════════════════════════════════════════════════════
function LikelihoodScatter({ records }) {
  const points = useMemo(() => {
    return records
      .filter(r => r.likelihood > 0 && r.relevance > 0)
      .slice(0, 500)
      .map(r => ({ x: Number(r.likelihood), y: Number(r.relevance) }));
  }, [records]);

  const data = {
    datasets: [{
      label: "Records",
      data: points,
      backgroundColor: "rgba(108, 99, 255, 0.5)",
      pointRadius: 5,
      pointHoverRadius: 8,
    }],
  };

  return (
    <ChartCard title="Likelihood vs Relevance" note="Each dot is one record">
      <Scatter
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...tooltipStyle,
              callbacks: {
                label: ctx => `Likelihood: ${ctx.raw.x}  Relevance: ${ctx.raw.y}`,
              },
            },
          },
          scales: { x: xAxis("Likelihood"), y: yAxis("Relevance") },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 6: PESTLE Distribution Doughnut
// ════════════════════════════════════════════════════════
function PestleChart({ records }) {
  const pestleData = useMemo(() => {
    const map = {};
    records.forEach(r => { if (r.pestle) map[r.pestle] = (map[r.pestle] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [records]);

  const data = {
    labels: pestleData.map(([k]) => k),
    datasets: [{
      data: pestleData.map(([, v]) => v),
      backgroundColor: COLORS.slice(0, pestleData.length).map(c => c + "bb"),
      borderColor: "#0f1120",
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  return (
    <ChartCard title="PESTLE Distribution" note="Records by PESTLE category">
      <Doughnut
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          cutout: "60%",
          plugins: {
            legend: { position: "right", labels: { color: "#9ca3af", font: { size: 11 }, boxWidth: 12, padding: 8 } },
            tooltip: tooltipStyle,
          },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 7: Sector Radar — Avg Intensity / Likelihood / Relevance per sector
// ════════════════════════════════════════════════════════
function SectorRadar({ records }) {
  const sectorData = useMemo(() => {
    const map = {};
    records.forEach(r => {
      if (!r.sector) return;
      if (!map[r.sector]) map[r.sector] = [];
      map[r.sector].push(r);
    });
    // Pick top 8 sectors by count
    return Object.entries(map)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 8)
      .map(([sector, recs]) => ({
        sector,
        intensity: +getAvg(recs, "intensity").toFixed(1),
        likelihood: +getAvg(recs, "likelihood").toFixed(1),
        relevance: +getAvg(recs, "relevance").toFixed(1),
      }));
  }, [records]);

  const data = {
    labels: sectorData.map(d => d.sector),
    datasets: [
      {
        label: "Avg Intensity",
        data: sectorData.map(d => d.intensity),
        borderColor: "#6C63FF",
        backgroundColor: "rgba(108,99,255,0.15)",
        pointBackgroundColor: "#6C63FF",
        pointRadius: 4,
      },
      {
        label: "Avg Likelihood",
        data: sectorData.map(d => d.likelihood),
        borderColor: "#43D9AD",
        backgroundColor: "rgba(67,217,173,0.1)",
        pointBackgroundColor: "#43D9AD",
        pointRadius: 4,
      },
      {
        label: "Avg Relevance",
        data: sectorData.map(d => d.relevance),
        borderColor: "#FFB547",
        backgroundColor: "rgba(255,181,71,0.1)",
        pointBackgroundColor: "#FFB547",
        pointRadius: 4,
      },
    ],
  };

  return (
    <ChartCard title="Sector Performance Radar" note="Top 8 sectors by record count">
      <Radar
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: "#9ca3af", font: { size: 11 }, boxWidth: 12, padding: 10 } },
            tooltip: tooltipStyle,
          },
          scales: {
            r: {
              ticks: { color: "#6b7280", font: { size: 9 }, backdropColor: "transparent" },
              grid: { color: "rgba(255,255,255,0.07)" },
              pointLabels: { color: "#9ca3af", font: { size: 10 } },
              angleLines: { color: "rgba(255,255,255,0.06)" },
            },
          },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 8: Intensity Histogram — distribution of intensity values
// ════════════════════════════════════════════════════════
function IntensityHistogram({ records }) {
  const { labels, counts } = useMemo(() => {
    const values = records.map(r => Number(r.intensity)).filter(v => !isNaN(v) && v > 0);
    if (!values.length) return { labels: [], counts: [] };

    // Use bucket size of 5 (0–5, 5–10, 10–15 ... up to max)
    const maxVal = Math.max(...values);
    const bucketSize = 5;
    const numBuckets = Math.ceil(maxVal / bucketSize);
    const buckets = Array(numBuckets).fill(0);
    values.forEach(v => {
      const b = Math.min(numBuckets - 1, Math.floor(v / bucketSize));
      buckets[b]++;
    });

    return {
      labels: buckets.map((_, i) => `${i * bucketSize}–${(i + 1) * bucketSize}`),
      counts: buckets,
    };
  }, [records]);

  const maxCount = Math.max(...counts, 1);

  const data = {
    labels,
    datasets: [{
      label: "Records",
      data: counts,
      // Darker shade for higher bars
      backgroundColor: counts.map(v => `rgba(255, 107, 107, ${0.3 + 0.7 * v / maxCount})`),
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  return (
    <ChartCard title="Intensity Distribution" note="How many records fall in each intensity range">
      <Bar
        data={data}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...tooltipStyle,
              callbacks: {
                title: items => `Intensity ${items[0].label}`,
                label: ctx => ` ${ctx.raw} records`,
              },
            },
          },
          scales: { x: xAxis("Intensity Range"), y: yAxis("Records") },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 9: Sector × PESTLE Stacked Bar
// ════════════════════════════════════════════════════════
function SectorPestleChart({ records }) {
  const { labels, datasets } = useMemo(() => {
    // Count records grouped by sector + pestle
    const sectorCount = {};
    const pestleSet = new Set();

    records.forEach(r => {
      if (!r.sector) return;
      const p = r.pestle || "Other";
      pestleSet.add(p);
      if (!sectorCount[r.sector]) sectorCount[r.sector] = {};
      sectorCount[r.sector][p] = (sectorCount[r.sector][p] || 0) + 1;
    });

    // Top 10 sectors by total records
    const topSectors = Object.entries(sectorCount)
      .sort((a, b) => {
        const ta = Object.values(a[1]).reduce((s, v) => s + v, 0);
        const tb = Object.values(b[1]).reduce((s, v) => s + v, 0);
        return tb - ta;
      })
      .slice(0, 10)
      .map(([s]) => s);

    const pestles = [...pestleSet].slice(0, 9);

    const datasets = pestles.map((p, i) => ({
      label: p,
      data: topSectors.map(s => sectorCount[s]?.[p] || 0),
      backgroundColor: COLORS[i % COLORS.length] + "cc",
      borderRadius: 0,
      borderSkipped: false,
    }));

    return { labels: topSectors, datasets };
  }, [records]);

  return (
    <ChartCard title="Sector by PESTLE (Stacked)" note="Top 10 sectors, stacked by PESTLE category">
      <Bar
        data={{ labels, datasets }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom", labels: { color: "#9ca3af", font: { size: 10 }, boxWidth: 10, padding: 8 } },
            tooltip: { ...tooltipStyle, mode: "index" },
          },
          scales: {
            x: { ...xAxis(), stacked: true },
            y: { ...yAxis("Records"), stacked: true },
          },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// CHART 10: Top Sources Bar
// ════════════════════════════════════════════════════════
function SourcesChart({ records }) {
  const sourceData = useMemo(() => {
    const map = {};
    records.forEach(r => { if (r.source) map[r.source] = (map[r.source] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [records]);

  const data = {
    labels: sourceData.map(([s]) => s),
    datasets: [{
      label: "Records",
      data: sourceData.map(([, v]) => v),
      backgroundColor: sourceData.map((_, i) => `hsla(${210 + i * 10}, 70%, 58%, 0.8)`),
      borderRadius: 5,
      borderSkipped: false,
    }],
  };

  return (
    <ChartCard title="Top 12 Sources" note="Most active data sources">
      <Bar
        data={data}
        options={{
          indexAxis: "y",
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: tooltipStyle },
          scales: { x: xAxis("Records"), y: yAxis() },
        }}
      />
    </ChartCard>
  );
}

// ════════════════════════════════════════════════════════
// Main export — renders all charts in a grid
// ════════════════════════════════════════════════════════
export default function Charts({ records, regionData, topicData }) {
  return (
    <div>
      {/* Full-width year trend */}
      <div className="chart-full">
        <YearTrendChart records={records} />
      </div>

      {/* 2-column grid */}
      <div className="charts-grid">
        <RegionIntensityChart regionData={regionData} />
        <TopicChart topicData={topicData} />
        <CountryChart records={records} />
        <LikelihoodScatter records={records} />
        <PestleChart records={records} />
        <SectorRadar records={records} />
        <IntensityHistogram records={records} />
        <SectorPestleChart records={records} />
      </div>

      {/* Full-width sources */}
      <div className="chart-full">
        <SourcesChart records={records} />
      </div>
    </div>
  );
}
