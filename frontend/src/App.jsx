import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoadingSpinner from "./components/LoadingSpinner";
import HomePage from "./pages/HomePage";
import ResultsPage from "./pages/ResultsPage";
import BuildQuery from "./pages/BuildQuery";
import GlobalHistory from "./pages/GlobalHistory";

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/preprocess-status");
        const data = await res.json();
        if (data.status === "done") {
          setReady(true);
        } else {
          setTimeout(checkStatus, 3000);
        }
      } catch (err) {
        console.error("Error checking backend status:", err);
        setTimeout(checkStatus, 3000);
      }
    };

    checkStatus();
  }, []);

  if (!ready) {
    return (
        <LoadingSpinner />
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/build-query" element={<BuildQuery />} />
        <Route path="/history" element={<GlobalHistory />}/>
      </Routes>
    </BrowserRouter>
  );
}
