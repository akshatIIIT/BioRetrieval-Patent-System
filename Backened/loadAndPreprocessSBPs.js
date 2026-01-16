


const fs = require("fs");
const path = require("path");
const { runPipelineKeyBert, runPipelineTextRank, runPipelineYake } = require("./utils/preprocess");
const { fetchSBPText } = require("./services/fetchSBPText");
const { get } = require("http");

const sbpProcessedTexts = {}; // holds preprocessed text per SBP

// Extracts Abstract, Claims, and Description from patent text
function extractRelevantSections(text) {
  const abstractMatch = text.match(/Abstract\s+([\s\S]*?)(?=\n\s*(Background|FIELD|Description|Claims|1\.|\(\d+\)|[A-Z][a-z]+\/[A-Z][a-z]+)?)/i);
  const claimsMatch = text.match(/Claims\s+([\s\S]*?)(?=(Description|BRIEF DESCRIPTION|DETAILED DESCRIPTION|EXAMPLE|[A-Z][a-z]+\/[A-Z][a-z]+)?)/i);
  const descriptionMatch = text.match(/Description\s+([\s\S]*?)(?=(Claims|REFERENCES|[A-Z][a-z]+\/[A-Z][a-z]+)?$)/i);

  const abstract = abstractMatch ? abstractMatch[1].trim() : '';
  const claims = claimsMatch ? claimsMatch[1].trim() : '';
  const description = descriptionMatch ? descriptionMatch[1].trim() : '';

  return `${abstract}\n\n${claims}\n\n${description}`;
}

async function loadAndPreprocessSBPs() {
  const dataDir = path.join(__dirname, "data");

  const sbpFolders = fs.readdirSync(dataDir).filter(file =>
    fs.statSync(path.join(dataDir, file)).isDirectory()
  );

  for (const sbp of sbpFolders) {
    console.log(` Processing SBP folder: ${sbp}`);

    const { fullText } = await fetchSBPText(sbp);
    if (!fullText) {
      console.warn(` No content found for SBP: ${sbp}`);
      continue;
    }

    const relevantText = extractRelevantSections(fullText);

    sbpProcessedTexts[sbp.toLowerCase()] = {}; // Initialize storage

    try {
      // Run all 3 pipelines in parallel
      const [yakeResult, textrankResult, keybertResult] = await Promise.all([
        runPipelineTextRank(relevantText),
        runPipelineKeyBert(relevantText),
        runPipelineYake(relevantText)
      ]);

      // Store results
      sbpProcessedTexts[sbp.toLowerCase()]["yake"] = yakeResult;
      sbpProcessedTexts[sbp.toLowerCase()]["textrank"] = textrankResult;
      sbpProcessedTexts[sbp.toLowerCase()]["keybert"] = keybertResult;

    } catch (err) {
      console.error(` Failed processing SBP ${sbp}:`, err);
      // You can optionally log a partial result or skip storing this SBP
    }
  }

  console.log(" Final Preprocessed Output:", sbpProcessedTexts);

}

function getKeywords(sbp, algorithm) {
  const algoKey = algorithm.toLowerCase();
  if (!sbpProcessedTexts[sbp]) throw new Error(`SBP "${sbp}" not found.`);
  if (!sbpProcessedTexts[sbp][algoKey]) throw new Error(`Algorithm "${algorithm}" not found for SBP "${sbp}".`);

  return sbpProcessedTexts[sbp][algoKey];
}

module.exports = { loadAndPreprocessSBPs,getKeywords,sbpProcessedTexts };
