// api.js
// All API calls to the backend (http://localhost:5000)
// We always fetch limit=1000 to get ALL records from MongoDB

import axios from "axios";

const BASE = "https://dashboard-8pcl.onrender.com";

// Get ALL records (no filters)
export function getAllData() {
  return axios.get(`${BASE}/api/data?limit=1000`);
}

// Get filtered records — only pass params that have a value
export function getFilteredData(filters) {
  // Remove empty filter values so we don't send ?region=&topic= etc.
  const cleanFilters = {};
  Object.entries(filters).forEach(([key, val]) => {
    if (val && val !== "") cleanFilters[key] = val;
  });
  return axios.get(`${BASE}/api/filter`, { params: { ...cleanFilters, limit: 1000 } });
}

// Get dropdown options for all filter fields
export function getFilterOptions() {
  return axios.get(`${BASE}/api/filters/options`);
}

// Get average intensity per region (pre-aggregated by server)
export function getRegionIntensity() {
  return axios.get(`${BASE}/api/analytics/avg-intensity-region`);
}

// Get topic distribution counts (pre-aggregated by server)
export function getTopicDistribution() {
  return axios.get(`${BASE}/api/analytics/topic-distribution`);
}
