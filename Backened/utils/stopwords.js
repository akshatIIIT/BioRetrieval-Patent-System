const fs = require("fs");
const path = require("path");

const stopwordsPath = path.join(__dirname, "..", "allStopwords.txt");

let stopwordsList = [];

try {
  const raw = fs.readFileSync(stopwordsPath, "utf-8");
  stopwordsList = raw
    .split("\n")
    .map(w => w.trim().toLowerCase())
    .filter(w => w.length > 0);
} catch (err) {
  console.error("Failed to load stopwords:", err.message);
}

module.exports = stopwordsList;
