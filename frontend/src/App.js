// App.js
// Top-level component. Holds all data state and passes it down to children.
// Simple structure: header → filters → stat cards → charts grid → data table

import React, { useState, useEffect } from "react";
import {
  getFilteredData,
  getFilterOptions,
  getRegionIntensity,
  getTopicDistribution,
} from "./api";

import StatCards from "./components/StatCards";
import FilterBar from "./components/FilterBar";
import Charts from "./components/Charts";
import DataTable from "./components/DataTable";
import "./styles.css";

// Default empty filters
const DEFAULT_FILTERS = {
  end_year: "",
  topic: "",
  sector: "",
  region: "",
  pestle: "",
  source: "",
  country: "",
  city: "",
};

export default function App() {
  // ── Data state ──
  const [records, setRecords] = useState([]);         // filtered records from API
  const [totalInDB, setTotalInDB] = useState(0);       // total records in MongoDB
  const [filterOptions, setFilterOptions] = useState({}); // dropdown option lists
  const [regionData, setRegionData] = useState([]);    // for region intensity chart
  const [topicData, setTopicData] = useState([]);      // for topic distribution chart

  // ── UI state ──
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("charts"); // "charts" or "table"

  // Load filter options once on mount
  useEffect(() => {
    getFilterOptions()
      .then(res => setFilterOptions(res.data))
      .catch(() => {}); // non-critical, just means dropdowns are empty
  }, []);

  // Load analytics (region + topic) once on mount
  useEffect(() => {
    getRegionIntensity().then(res => setRegionData(res.data.data)).catch(() => {});
    getTopicDistribution().then(res => setTopicData(res.data.data)).catch(() => {});
  }, []);

  // Reload records whenever filters change
  useEffect(() => {
    setLoading(true);
    setError(null);

    getFilteredData(filters)
      .then(res => {
        setRecords(res.data.data || []);
        setTotalInDB(res.data.totalRecords || res.data.data?.length || 0);
      })
      .catch(() => setError("Cannot reach server. Make sure backend is running on port 5000."))
      .finally(() => setLoading(false));
  }, [filters]);

  // Update a single filter value
  function handleFilterChange(key, value) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  // Reset all filters back to empty
  function handleReset() {
    setFilters(DEFAULT_FILTERS);
  }

  const activeFilterCount = Object.values(filters).filter(v => v !== "").length;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-left">
          <span className="logo">◈</span>
          <h1 className="site-title">InsightPulse</h1>
          <span className="site-sub">Analytics Dashboard</span>
        </div>
        <div className="header-right">
          {loading && <span className="badge badge-loading">Loading…</span>}
          {activeFilterCount > 0 && (
            <span className="badge badge-filter">{activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active</span>
          )}
          <span className="badge badge-count">
            {records.length.toLocaleString()} / {totalInDB.toLocaleString()} records
          </span>
        </div>
      </header>

      {/* ── Filter Bar ── */}
      <FilterBar
        filters={filters}
        options={filterOptions}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* ── Main Content ── */}
      <main className="main">
        {error && <div className="error-box">⚠ {error}</div>}

        {/* Stat Cards — always visible */}
        <StatCards records={records} totalInDB={totalInDB} />

        {/* Tab toggle */}
        <div className="tab-row">
          <button
            className={`tab-btn ${activeTab === "charts" ? "active" : ""}`}
            onClick={() => setActiveTab("charts")}
          >
            📊 Charts
          </button>
          <button
            className={`tab-btn ${activeTab === "table" ? "active" : ""}`}
            onClick={() => setActiveTab("table")}
          >
            📋 Data Table
          </button>
        </div>

        {/* Charts view */}
        {activeTab === "charts" && (
          <Charts records={records} regionData={regionData} topicData={topicData} />
        )}

        {/* Table view */}
        {activeTab === "table" && (
          <DataTable records={records} />
        )}
      </main>
    </div>
  );
}
