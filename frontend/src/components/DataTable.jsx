// DataTable.jsx
// Sortable, paginated table of all records.
// Click any column header to sort by it.

import React, { useState, useMemo } from "react";

const PAGE_SIZE = 15;

const COLUMNS = [
  { key: "title",     label: "Title" },
  { key: "topic",     label: "Topic" },
  { key: "sector",    label: "Sector" },
  { key: "region",    label: "Region" },
  { key: "country",   label: "Country" },
  { key: "intensity", label: "Intensity",  numeric: true },
  { key: "likelihood",label: "Likelihood", numeric: true },
  { key: "relevance", label: "Relevance",  numeric: true },
  { key: "end_year",  label: "Year",       numeric: true },
  { key: "pestle",    label: "PESTLE" },
];

// Color-coded intensity badge
function IntensityBadge({ value }) {
  const n = Number(value);
  const color = n >= 20 ? "#FF6B6B" : n >= 10 ? "#FFB547" : "#43D9AD";
  return (
    <span style={{
      background: color + "22", color, padding: "2px 8px",
      borderRadius: "4px", fontWeight: 600, fontSize: "0.78rem",
    }}>
      {n || "—"}
    </span>
  );
}

export default function DataTable({ records }) {
  const [sortKey, setSortKey]   = useState("intensity");
  const [sortAsc, setSortAsc]   = useState(false);
  const [page, setPage]         = useState(1);

  // Sort records
  const sorted = useMemo(() => {
    return [...records].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const an = Number(av), bn = Number(bv);
      if (!isNaN(an) && !isNaN(bn)) return sortAsc ? an - bn : bn - an;
      return sortAsc
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [records, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageRows   = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleSort(key) {
    if (sortKey === key) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(false); }
    setPage(1);
  }

  return (
    <div className="table-wrap">
      <div className="table-info">
        {records.length.toLocaleString()} records · page {page} of {totalPages} ·
        sorted by <strong>{sortKey}</strong> ({sortAsc ? "asc" : "desc"})
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {COLUMNS.map(col => (
                <th key={col.key} onClick={() => handleSort(col.key)} className="th-sortable">
                  {col.label} {sortKey === col.key ? (sortAsc ? "↑" : "↓") : "⇅"}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={i} className="table-row">
                <td className="td-title" title={row.title}>{row.title?.slice(0, 45) || "—"}{row.title?.length > 45 ? "…" : ""}</td>
                <td><span className="tag">{row.topic || "—"}</span></td>
                <td>{row.sector || "—"}</td>
                <td>{row.region || "—"}</td>
                <td>{row.country || "—"}</td>
                <td className="td-num"><IntensityBadge value={row.intensity} /></td>
                <td className="td-num">{row.likelihood || "—"}</td>
                <td className="td-num">{row.relevance || "—"}</td>
                <td className="td-num">{row.end_year || "—"}</td>
                <td>{row.pestle || "—"}</td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: "#4b5563" }}>No records match current filters</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(1)}>«</button>
        <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹ Prev</button>
        {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
          const p = Math.max(1, Math.min(totalPages - 6, page - 3)) + i;
          if (p < 1 || p > totalPages) return null;
          return (
            <button key={p} onClick={() => setPage(p)} className={p === page ? "page-active" : ""}>{p}</button>
          );
        })}
        <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next ›</button>
        <button disabled={page >= totalPages} onClick={() => setPage(totalPages)}>»</button>
      </div>
    </div>
  );
}
