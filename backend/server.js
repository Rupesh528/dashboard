/**
 * server.js
 * Production-ready backend for Visualization Dashboard
 * 
 * Features:
 * - MongoDB Atlas connection
 * - Pagination support
 * - Advanced filtering
 * - Aggregation endpoints for charts
 * - Proper error handling
 * - Clean structured responses
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* =======================
   DATABASE CONNECTION
========================== */

// const uri = "YOUR_MONGODB_ATLAS_CONNECTION_STRING";
const uri = "mongodb+srv://sahanirupesh528:R7geuELet2HmWTkm@cluster0.xcxjabr.mongodb.net/dashboard-assesment?retryWrites=true&w=majority";


mongoose.connect(uri)
  .then(() => console.log("MongoDB Atlas Connected ✅"))
  .catch(err => {
    console.error("Database Connection Failed ❌");
    console.error(err.message);
    process.exit(1);
  });

/* =======================
   MODEL (Flexible Schema)
========================== */

const DataSchema = new mongoose.Schema({}, { strict: false });
const Data = mongoose.model("Data", DataSchema, "raw-data");

/* =======================
   HELPER: Build Filters
========================== */

function buildQuery(params) {
  const query = {};

  if (params.region) query.region = params.region;
  if (params.country) query.country = params.country;
  if (params.topic) query.topic = params.topic;
  if (params.sector) query.sector = params.sector;
  if (params.source) query.source = params.source;
  if (params.pestle) query.pestle = params.pestle;
  if (params.swot) query.swot = params.swot;
  if (params.city) query.city = params.city;
  if (params.end_year) query.end_year = Number(params.end_year);

  return query;
}

/* =======================
   GET ALL DATA (Paginated)
========================== */

app.get("/api/data", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const total = await Data.countDocuments();
    const data = await Data.find()
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total,
      data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch data",
      error: error.message
    });
  }
});

/* =======================
   FILTERED DATA (Paginated)
========================== */

app.get("/api/filter", async (req, res) => {
  try {
    const query = buildQuery(req.query);

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const total = await Data.countDocuments(query);

    const data = await Data.find(query)
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total,
      data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Filtering failed",
      error: error.message
    });
  }
});

/* =======================
   AGGREGATION 1:
   Average Intensity by Region
========================== */

app.get("/api/analytics/avg-intensity-region", async (req, res) => {
  try {
    const result = await Data.aggregate([
      { $match: { region: { $ne: "" } } },
      {
        $group: {
          _id: "$region",
          avgIntensity: { $avg: "$intensity" }
        }
      },
      { $sort: { avgIntensity: -1 } }
    ]);

    res.json({ success: true, data: result });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Aggregation failed",
      error: error.message
    });
  }
});

/* =======================
   AGGREGATION 2:
   Topics Distribution Count
========================== */

app.get("/api/analytics/topic-distribution", async (req, res) => {
  try {
    const result = await Data.aggregate([
      { $match: { topic: { $ne: "" } } },
      {
        $group: {
          _id: "$topic",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({ success: true, data: result });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Aggregation failed",
      error: error.message
    });
  }
});

/* =======================
   FILTER OPTIONS
========================== */

app.get("/api/filters/options", async (req, res) => {
  try {
    const [regions, countries, topics, sectors, sources, pestles, cities, years] =
      await Promise.all([
        Data.distinct("region"),
        Data.distinct("country"),
        Data.distinct("topic"),
        Data.distinct("sector"),
        Data.distinct("source"),
        Data.distinct("pestle"),
        Data.distinct("city"),
        Data.distinct("end_year"),
      ]);

    res.json({
      success: true,
      regions: regions.filter(Boolean).sort(),
      countries: countries.filter(Boolean).sort(),
      topics: topics.filter(Boolean).sort(),
      sectors: sectors.filter(Boolean).sort(),
      sources: sources.filter(Boolean).sort(),
      pestles: pestles.filter(Boolean).sort(),
      cities: cities.filter(Boolean).sort(),
      years: years.filter(Boolean).sort((a, b) => a - b),
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch filter options",
      error: error.message
    });
  }
});

/* =======================
   GLOBAL ERROR HANDLER
========================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found"
  });
});

/* =======================
   START SERVER
========================== */

app.listen(5000, () =>
  console.log("Server running on port 5000 🚀")
);