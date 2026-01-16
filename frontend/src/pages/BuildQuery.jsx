

import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function BuildQuery() {
  const location = useLocation();
  const navigate = useNavigate();
  const { sbp, algo } = location.state || {};

  // Mapping SBP to default keywords from your table
  const defaultKeywordsMap = {
    gecko: ["Gecko", "Adhesion", "Shear"],
    spider: ["Spider", "Recombinant", "Protein"],
    lotus: ["Lotus", "Cleaning", "Hydrophobic"],
    shark: ["Shark", "Drag", "Denticle"],
  };

  const [manualKeywords, setManualKeywords] = useState("");
  const [requiredPatents, setRequiredPatents] = useState(50); // by default i am taking this
  const [responseMessage, setResponseMessage] = useState("");

  // Auto-set keywords when SBP changes
  useEffect(() => {
    if (sbp && defaultKeywordsMap[sbp]) {
      setManualKeywords(defaultKeywordsMap[sbp].join(", "));
    }
  }, [sbp]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:3000/api/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sbp,
          algo,
          manualKeywords: manualKeywords.split(",").map((kw) => kw.trim()),
          requiredPatents: parseInt(requiredPatents, 10), //  send to backend
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setResponseMessage("Query submitted successfully.");
        setTimeout(() => {
          navigate("/history");
        }, 2000);
      } else {
        setResponseMessage(`Error: ${data.error}`);
      }
    } catch (error) {
      setResponseMessage("Something went wrong.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-green-50 to-slate-100 px-2">
      <div className="w-full max-w-xl mx-auto rounded-3xl bg-white/80 backdrop-blur-md border border-green-100 shadow-2xl p-8">
        <h1 className="text-3xl font-extrabold text-center text-green-700 mb-2 flex items-center justify-center gap-2 drop-shadow">
          <Sparkles className="w-6 h-6 text-violet-500" /> Build Query
        </h1>
        <div className="flex justify-center gap-3 mb-6">
          <span className="px-3 py-1 bg-green-100 text-green-700 font-bold rounded-full text-sm">
            {sbp || "No SBP"}
          </span>
          <span className="px-3 py-1 bg-violet-100 text-violet-700 font-bold rounded-full text-sm">
            {algo || "No Algorithm"}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="manualKeywords"
              className="block font-semibold mb-2 text-gray-700"
            >
              SBP-Specific Keywords{" "}
              <span className="font-normal text-gray-400">(auto-filled)</span>:
            </label>
            <textarea
              id="manualKeywords"
              rows={4}
              className="w-full rounded-xl border border-green-200 p-3 shadow focus:outline-none focus:ring-2 focus:ring-green-200 transition placeholder-gray-400 bg-white"
              value={manualKeywords}
              onChange={(e) => setManualKeywords(e.target.value)}
            />
          </div>

          {/*  New Number of patents required field */}
          <div>
            <label
              htmlFor="requiredPatents"
              className="block font-semibold mb-2 text-gray-700"
            >
              Number of Patents Required:
            </label>
            <input
              id="requiredPatents"
              type="number"
              min="1"
              value={requiredPatents}
              onChange={(e) => setRequiredPatents(e.target.value)}
              className="w-full rounded-xl border border-green-200 p-3 shadow focus:outline-none focus:ring-2 focus:ring-green-200 transition bg-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-bold text-lg bg-gradient-to-r from-green-500 to-violet-500 text-white shadow-lg hover:scale-105 hover:from-green-600 hover:to-violet-600 transition disabled:opacity-60"
            disabled={!manualKeywords.trim() || !requiredPatents}
          >
            Submit Query
          </button>
        </form>

        {responseMessage && (
          <div
            className={`mt-6 text-center font-semibold ${
              responseMessage.startsWith("Error") ||
              responseMessage === "Something went wrong."
                ? "text-red-600"
                : "text-green-700 animate-pulse"
            }`}
          >
            {responseMessage}
          </div>
        )}
      </div>
    </div>
  );
}
