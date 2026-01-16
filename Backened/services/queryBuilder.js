const axios = require("axios");
const { sbpProcessedTexts,getKeywords } = require("../loadAndPreprocessSBPs");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const globalPatentHistory = [];
// 1. Select a random subset of keywords
function getRandomKeywords(keywords, count) {
  const shuffled = [...keywords].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}


async function queryUntilResults({ sbp, algorithm, manualKeywords, requiredPatents}) {
  // initial/limits per algorithm
  let initialSize = algorithm === "textrank" ? 5 : 8;
  const lowerBound = algorithm === "textrank" ? 3 : 3;
  const retryLimit = 5;

  let retries = 0;
  const discoveredPatentIds = new Set();
  const collected = []; // array of patent objects {doc_id, title}

  while (initialSize >= lowerBound && collected.length < requiredPatents) {
    // how many random keywords to pick
    const numToPick = Math.max(0, initialSize - manualKeywords.length);
    console.log("Number of random keywords to pick:", numToPick);
    const selectedKeywords = getRandomKeywords(getKeywords(sbp, algorithm), numToPick);

    const allKeywords = [...manualKeywords, ...selectedKeywords];
    console.log("Running query with keywords:", allKeywords);

    let patents = [];
    try {

      const pythonResponse = await runPatentScript(allKeywords, "AND", Math.max(requiredPatents, 500));
      // pythonResponse expected: array of { doc_id, title } 
      patents = Array.isArray(pythonResponse) ? pythonResponse : [];
    } catch (err) {
      console.error("runPatentScript error:", err.message || err);
      // treat as failed attempt -> increment retries
      retries++;
      if (retries >= retryLimit) {
        initialSize--;
        retries = 0;
      }
      continue; // next loop
    }

    console.log(`Query returned ${patents.length} patents.`);

    if (patents.length >= 40) {
      // take top 20 
      const toTake = Math.min(20, patents.length, requiredPatents - collected.length);
      const slice = patents.slice(0, toTake);

      // adding only unique doc ids
      let added = 0;
      for (const p of slice) {
        const id = p.doc_id || p.document || p.patent_id || p.id;
        const title = p.title || p.patent_title || p.inventionTitle || "";
        if (!id) continue; // skip if no id
        if (!discoveredPatentIds.has(id)) {
          discoveredPatentIds.add(id);
          // normalize to {doc_id, title}
          collected.push({ doc_id: id, title });
          globalPatentHistory.push({ doc_id: id, title });
          added++;
          if (collected.length >= requiredPatents) break;
        }
      }

      if (added > 0) {
        retries = 0;
      } else {
        retries++;
      }
    } else {
      console.log("Result count < 40 — will try another keyword set (counts as a retry).");
      retries++;
    }
    if (retries >= retryLimit) {
      initialSize--;
      retries = 0;
      console.log("Retry limit hit — decreasing query size to", initialSize);
    }
  }

  // Final return
  if (collected.length >= requiredPatents) {
    return {
      success: true,
      requested: requiredPatents,
      results: collected.slice(0, requiredPatents),
    };
  } else {
    return {
      success: false,
      message: "Stopped before reaching required number of patents.",
      requested: requiredPatents,
      obtained: collected.length,
      results: collected,
    };
  }
}


function runPatentScript(
  keywords,
  operator = "AND",
  max_entries = 500
) {
  return new Promise((resolve, reject) => {
    const pythonPath = "python"; 
    const scriptPath = path.join(__dirname, "../beautifulsouppatentsearch.py");
    const outputPath = path.join(path.dirname(scriptPath), "patents.json");

    let stderr = "";

    const py = spawn(pythonPath, [scriptPath]);

    py.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    py.on("close", async (code) => {
      if (code === 0) {
        try {
          // Wait up to 30 seconds for the file
          const startTime = Date.now();
          while (
            (!fs.existsSync(outputPath) ||
              fs.statSync(outputPath).size === 0) &&
            Date.now() - startTime < 30000
          ) {
            await new Promise((r) => setTimeout(r, 500)); // poll every 500ms
          }

          if (!fs.existsSync(outputPath)) {
            return reject(
              new Error(`Output file not found after waiting: ${outputPath}`)
            );
          }

          const fileContent = fs.readFileSync(outputPath, "utf-8");
          const json = JSON.parse(fileContent);
          resolve(json);
        } catch (err) {
          reject(
            new Error("Failed to read or parse output file: " + err.message)
          );
        }
      } else {
        reject(new Error(`Python exited with code ${code}: ${stderr}`));
      }
    });

    // Send parameters to Python
    py.stdin.write(
      JSON.stringify({
        keywords,
        operator,
        max_entries,
      })
    );
    py.stdin.end();
  });
}



// Export everything
module.exports = {
  getRandomKeywords,
  queryUntilResults,
  globalPatentHistory,
};
