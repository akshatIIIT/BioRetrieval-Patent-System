
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { ChevronDown, Cpu, Leaf, Bug, Droplet, Fish } from "lucide-react"; // For icons, install lucide-react

export default function SBPSelector() {
  const [selectedSBP, setSelectedSBP] = useState("");
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    if (selectedSBP && selectedAlgorithm) {
      navigate(`/results?sbp=${selectedSBP}&algo=${selectedAlgorithm}`);
    }
  };

  // SBP options with icons
  const sbpOptions = [
    { value: "gecko", label: "Gecko", icon: <Leaf className="w-5 h-5 text-green-500" /> },
    { value: "spider", label: "Spider", icon: <Bug className="w-5 h-5 text-violet-600" /> },
    { value: "lotus", label: "Lotus", icon: <Droplet className="w-5 h-5 text-blue-500" /> },
    { value: "shark", label: "Shark", icon: <Fish className="w-5 h-5 text-cyan-500" /> },
  ];

  const algoOptions = [
    { value: "yake", label: "Yake" },
    { value: "textrank", label: "TextRank" },
    { value: "keybert", label: "KeyBert" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-green-50 to-slate-100 px-4">
      <div className="w-full max-w-md rounded-3xl shadow-2xl bg-white/80 backdrop-blur-md border border-green-100 p-8 space-y-8">
        <h1 className="text-3xl font-extrabold text-center text-green-700 mb-2 drop-shadow">
          Select SBP
        </h1>
        <p className="text-center text-gray-500 text-sm mb-6">
          Choose your Source Biological Patent (SBP) and preferred algorithm to start retrieval.
        </p>

        <div className="space-y-6">
          {/* SBP Select */}
          <div>
            <label className="block font-medium text-gray-800 mb-2">SBP</label>
            <div className="relative">
              <select
                value={selectedSBP}
                onChange={(e) => setSelectedSBP(e.target.value)}
                className="w-full p-3 rounded-xl border focus:border-green-400 focus:ring-2 focus:ring-green-100 text-gray-900 bg-white appearance-none transition"
              >
                <option value="">-- Choose an SBP --</option>
                {sbpOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            {/* Custom icon row */}
            {selectedSBP && (
              <div className="flex items-center mt-2 gap-2 text-sm font-medium">
                {sbpOptions.find(opt => opt.value === selectedSBP)?.icon}
                <span className="capitalize">{selectedSBP}</span>
              </div>
            )}
          </div>

          {/* Algorithm Select */}
          <div>
            <label className="block font-medium text-gray-800 mb-2">Algorithm</label>
            <div className="relative">
              <select
                value={selectedAlgorithm}
                onChange={(e) => setSelectedAlgorithm(e.target.value)}
                className="w-full p-3 rounded-xl border focus:border-violet-400 focus:ring-2 focus:ring-violet-100 text-gray-900 bg-white appearance-none transition"
              >
                <option value="">-- Choose an Algorithm --</option>
                {algoOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <Button
          className="w-full py-3 mt-2 rounded-xl font-bold text-lg bg-gradient-to-r from-green-500 to-violet-500 text-white shadow-lg hover:scale-105 hover:from-green-600 hover:to-violet-600 transition disabled:opacity-60"
          onClick={handleSubmit}
          disabled={!selectedSBP || !selectedAlgorithm}
        >
          Start Retrieval
        </Button>
      </div>
    </div>
  );
}
