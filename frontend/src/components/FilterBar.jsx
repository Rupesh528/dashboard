// FilterBar.jsx
// Horizontal row of filter dropdowns below the header.
// Options are loaded from the API (/api/filters/options).

import React from "react";

// List of all filters with their label and which API option key to use
const FILTERS = [
  { key: "end_year", label: "Year",    optKey: "years" },
  { key: "topic",    label: "Topic",   optKey: "topics" },
  { key: "sector",   label: "Sector",  optKey: "sectors" },
  { key: "region",   label: "Region",  optKey: "regions" },
  { key: "pestle",   label: "PESTLE",  optKey: "pestles" },
  { key: "source",   label: "Source",  optKey: "sources" },
  { key: "country",  label: "Country", optKey: "countries" },
  { key: "city",     label: "City",    optKey: "cities" },
];

export default function FilterBar({ filters, options, onChange, onReset }) {
  return (
    <div className="filter-bar">
      <div className="filter-fields">
        {FILTERS.map(({ key, label, optKey }) => {
          const opts = options[optKey] || [];
          return (
            <div key={key} className="filter-item">
              <label className="filter-label">{label}</label>
              <select
                className="filter-select"
                value={filters[key]}
                onChange={e => onChange(key, e.target.value)}
              >
                <option value="">All</option>
                {opts.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
      <button className="reset-btn" onClick={onReset}>
        ✕ Reset
      </button>
    </div>
  );
}
