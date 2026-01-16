const { spawn } = require("child_process");
const path = require("path");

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

runPythonScript("scripts/TextRank.py", "Sample text for keyword extraction")