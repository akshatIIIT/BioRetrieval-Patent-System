

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader } from "lucide-react"; // install lucide-react for spinner

export default function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract from URL params
  const searchParams = new URLSearchParams(location.search);
  const sbpParam = searchParams.get("sbp");
  const algoParam = searchParams.get("algo");

  // Extract from location state
  const sbpState = location.state?.sbp;
  const algoState = location.state?.algo;

  // Use state first if available, otherwise fallback to query params
  const sbp = sbpState || sbpParam;
  const algo = algoState || algoParam;

  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKeywords = async () => {
      if (!sbp || !algo) {
        setKeywords(["Missing SBP or algorithm."]);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`http://localhost:3000/api/keywords?sbp=${sbp}&algo=${algo}`);
        const data = await res.json();
        if (res.ok) {
          setKeywords(data.keywords);
        } else {
          setKeywords([data.error]);
        }
      } catch (err) {
        setKeywords(["Error fetching keywords."]);
      } finally {
        setLoading(false);
      }
    };

    fetchKeywords();
  }, [sbp, algo]);

  const handleQueryBuilding = () => {
    navigate("/build-query", { state: { sbp, algo } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-green-50 to-slate-100 px-2">
      <div className="w-full max-w-xl mx-auto rounded-3xl bg-white/80 backdrop-blur-md border border-green-100 shadow-2xl p-8">
        <h1 className="text-3xl font-extrabold text-green-700 text-center mb-2 drop-shadow">
          Keywords Extraction
        </h1>
        <div className="flex justify-center items-center gap-3 mb-6">
          <span className="px-3 py-1 bg-green-100 text-green-700 font-bold rounded-full text-sm">
            {sbp || "No SBP"}
          </span>
          <span className="px-3 py-1 bg-violet-100 text-violet-700 font-bold rounded-full text-sm">
            {algo || "No Algorithm"}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader className="animate-spin w-10 h-10 text-green-400 mb-3" />
            <span className="text-gray-500 text-lg animate-pulse">Loading keywords...</span>
            <div className="mt-4 w-full space-y-2">
              {/* Skeleton loader effect */}
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-5 w-3/4 mx-auto bg-gradient-to-r from-green-100 via-gray-100 to-green-100 rounded animate-pulse"
                ></div>
              ))}
            </div>
          </div>
        ) : (
          <ul className="bg-green-50 border border-green-200 rounded-xl p-5 shadow-inner list-none flex flex-wrap gap-3 justify-center">
            {keywords.map((kw, idx) => (
              <li
                key={idx}
                className="px-3 py-1 rounded-full bg-white shadow text-green-800 font-medium text-sm hover:bg-green-100 transition"
              >
                {kw}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex justify-center">
          <button
            onClick={handleQueryBuilding}
            className="bg-gradient-to-r from-green-500 to-violet-500 hover:from-green-600 hover:to-violet-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg text-lg transition hover:scale-105"
          >
            Build Query
          </button>
        </div>
      </div>
    </div>
  );
}
