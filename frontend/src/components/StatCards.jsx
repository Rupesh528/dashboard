// StatCards.jsx
// Shows 10 KPI summary cards at the top of the dashboard.
// All values are computed from the current filtered records.

import React from "react";
import { getAvg, getMax, getMedian, countUnique, getMostCommon } from "../helpers";

export default function StatCards({ records, totalInDB }) {
  // Compute all stats from current records
  const total        = records.length;
  const avgIntensity = getAvg(records, "intensity").toFixed(1);
  const maxIntensity = getMax(records, "intensity");
  const medIntensity = getMedian(records, "intensity");
  const avgLikelihood = getAvg(records, "likelihood").toFixed(1);
  const avgRelevance  = getAvg(records, "relevance").toFixed(1);
  const countries    = countUnique(records, "country");
  const topics       = countUnique(records, "topic");
  const sectors      = countUnique(records, "sector");
  const sources      = countUnique(records, "source");
  const topRegion    = getMostCommon(records, "region");
  const topSector    = getMostCommon(records, "sector");
  const topPestle    = getMostCommon(records, "pestle");
  const highIntensity = records.filter(r => Number(r.intensity) >= 20).length;

  const cards = [
    { label: "Total Records",    value: total.toLocaleString(),  note: `of ${totalInDB.toLocaleString()} in DB`,    color: "#6C63FF" },
    { label: "Avg Intensity",    value: avgIntensity,             note: `Max ${maxIntensity} · Median ${medIntensity}`, color: "#FF6B6B" },
    { label: "Avg Likelihood",   value: avgLikelihood,            note: "Scale 1–5",                                  color: "#43D9AD" },
    { label: "Avg Relevance",    value: avgRelevance,             note: "Scale 1–7",                                  color: "#FFB547" },
    { label: "High Intensity",   value: highIntensity,            note: "Records scoring ≥ 20",                       color: "#F87171" },
    { label: "Countries",        value: countries,                note: `${topics} topics · ${sectors} sectors`,      color: "#38BDF8" },
    { label: "Unique Sources",   value: sources,                  note: "Data sources tracked",                       color: "#A78BFA" },
    { label: "Top Region",       value: topRegion,                note: "Most records",                               color: "#FB923C", isText: true },
    { label: "Top Sector",       value: topSector,                note: "Most records",                               color: "#34D399", isText: true },
    { label: "Top PESTLE",       value: topPestle,                note: "Primary category",                           color: "#60A5FA", isText: true },
  ];

  return (
    <div className="stat-grid">
      {cards.map(card => (
        <div
          key={card.label}
          className="stat-card"
          style={{ borderBottom: `3px solid ${card.color}` }}
        >
          <div className="stat-label">{card.label}</div>
          <div className={`stat-value ${card.isText ? "stat-value-text" : ""}`}>
            {card.value}
          </div>
          <div className="stat-note">{card.note}</div>
        </div>
      ))}
    </div>
  );
}
