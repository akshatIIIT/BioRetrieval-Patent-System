
const fs = require("fs");
const path = require("path");

async function fetchSBPText(sbp) {
  return new Promise((resolve, reject) => {
    const folderPath = path.join(__dirname, "../data", sbp);

    fs.readdir(folderPath, (err, files) => {
      if (err) {
        console.error(` Error reading SBP folder ${sbp}:`, err.message);
        return reject(err);
      }

      const txtFiles = files.filter(file => file.endsWith(".txt"));
      let combinedText = "";

      txtFiles.forEach(file => {
        const filePath = path.join(folderPath, file);
        const content = fs.readFileSync(filePath, "utf8");
        combinedText += content + "\n";
      });

      resolve({
        sbp,
        fullText: combinedText
      });
    });
  });
}

module.exports = { fetchSBPText };
