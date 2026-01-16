

const express = require("express");
const cors = require("cors");
const app = express();

const { loadAndPreprocessSBPs, getKeywords } = require("./loadAndPreprocessSBPs"); // Custom module
const {queryUntilResults, globalPatentHistory}= require("./services/queryBuilder"); // Custom module
app.use(cors());
app.use(express.json());

let isPreprocessingDone = false;



// Root route
app.get("/", (req, res) => res.send("Patent backend running!"));

// Frontend polling route
app.get("/api/preprocess-status", (req, res) => {
  res.json({ status: isPreprocessingDone ? "done" : "pending" });
});

// API to fetch input from frontend
app.get("/api/keywords", (req, res) => {
  const { sbp, algo } = req.query;

  try {
    if(algo=='textrank'){
      console.log(sbp);
    }
    const keywords = getKeywords(sbp, algo);
    res.json({ keywords });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// API to send data to frontend
app.post("/api/extract-keywords", async (req, res) => {
  const { sbp, algorithm } = req.body;

  if (!isPreprocessingDone) {
    return res.status(503).json({ error: "Preprocessing not complete yet" });
  }

  try {
    const keywords = await getKeywords(sbp, algorithm);
    res.json({ keywords });
  } catch (error) {
    console.error("Keyword extraction error:", error);
    res.status(500).json({ error: "Failed to extract keywords" });
  }
});


app.post("/api/query", (req, res) => {
  const { sbp, algo, manualKeywords, requiredPatents } = req.body;

  if (
    !sbp ||
    !algo ||
    !manualKeywords ||
    !Array.isArray(manualKeywords) ||
    !requiredPatents ||
    isNaN(requiredPatents) ||
    requiredPatents <= 0
  ) {
    return res.status(400).json({ error: "Invalid or missing data" });
  }

  console.log("🔧 Received query submission:");
  console.log("SBP:", sbp);
  console.log("Algorithm:", algo);
  console.log("Manual Keywords:", manualKeywords);
  console.log("Required Patents:", requiredPatents);

  try {
    const result = queryUntilResults({
      sbp,
      algorithm: algo,
      manualKeywords,
      requiredPatents: Number(requiredPatents)
    });
    res.json({ message: "Query executed successfully", result });
  } catch (err) {
    console.error("Query execution error:", err);
    res.status(500).json({ error: "Failed to query patents" });
  }
});


app.get("/api/patent-history",(req,res)=>{
  res.json(globalPatentHistory);
});
// Start backend and run preprocessing at startup
const PORT = 3000;
app.listen(PORT, async () => {
  console.log(` Server running on port ${PORT}`);
  try {
    await loadAndPreprocessSBPs();
    isPreprocessingDone = true;
    console.log(" Preprocessing completed!");
  } catch (err) {
    console.error(" Error during preprocessing:", err);
  }
});
