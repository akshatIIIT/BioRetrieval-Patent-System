

const { PythonShell } = require("python-shell");
const path = require("path");
const fs = require("fs");

function runPython(script, text) {
  return new Promise((resolve, reject) => {
    const pyshell = new PythonShell(path.join(__dirname, "..", script), {
      mode: "json", // Expect JSON output
      pythonOptions: ["-u"],
    });

    let result = null;

    pyshell.on("message", (msg) => {
      result = msg;
    });

    pyshell.on("stderr", (err) => {
      console.error("Python stderr:", err);
    });

    pyshell.on("close", () => {
      resolve(result);
    });

    pyshell.on("error", (err) => {
      console.error("PythonShell Error:", err);
      reject(err);
    });

    // Send large input safely via stdin
    pyshell.send(text);
    pyshell.end((err) => {
      if (err) reject(err);
    });
  });
}


const { spawn } = require("child_process");

/**
 * Executes a Python script inside the virtual environment, with input and full process result.
 * @param {string} relativeScriptPath - Python script path relative to project root.
 * @param {string} inputText - Input to send via stdin.
 * @returns {Promise<{ stdout: string, stderr: string, exitCode: number }>}
 */
function runPythonScript(relativeScriptPath, inputText = "") {
  return new Promise((resolve) => {
    const pythonPath = path.resolve(__dirname, "..", "..", ".venv", "Scripts", "python.exe");

    const scriptPath = path.join(process.cwd(), relativeScriptPath);

    const python = spawn(pythonPath, [scriptPath]);

    let stdout = "";
    let stderr = "";

    python.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    python.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    python.on("error", (err) => {
      console.error(" Failed to start Python process:", err.message);
      resolve({ stdout: "", stderr: err.message, exitCode: -1 });
    });

    python.on("exit", (code) => {
      resolve({
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        exitCode: code !== null ? code : -1,
      });
    });

    // Send input and close stdin
    python.stdin.write(inputText);
    python.stdin.end();
  });
}

async function runPipelineKeyBert(initialText) {
  try {
  
    const keybertOutput = await runPython("./scripts/KeyBERT.py", initialText);
    console.log(" KeyBERT Done", keybertOutput); // calling keybert

    return keybertOutput;
  } catch (err) {
    console.error(" Pipeline failed:", err);
    return null;
  }
}

async function runPipelineTextRank(initialText) {
  try {
    const dir = await runPythonScript("./scripts/TextRank.py", initialText);
    const filePath = path.join(__dirname, '..', 'textrank_output.json');

    // Read the entire file content as a string (UTF-8)
    const fileContent = fs.readFileSync(filePath, 'utf-8');

    console.log(" Textrank Content:", fileContent);
    return JSON.parse(fileContent);
  } catch (err) {
    console.error(" Pipeline failed:", err);
  }
}

async function runPipelineYake(initialText) {
  try {
    
    const yakeOutput = await runPython("./scripts/YAKE.py", initialText);
    console.log(" Yake Done", yakeOutput); // calling keybert


    return yakeOutput;
  } catch (err) {
    console.error(" Pipeline failed:", err);
    return null;
  }
}

module.exports = { runPipelineKeyBert,runPipelineTextRank,runPipelineYake};
