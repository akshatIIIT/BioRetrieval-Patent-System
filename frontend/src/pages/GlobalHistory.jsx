import { useEffect, useState } from "react";

const GlobalHistory = () => {
  const [patents, setPatents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/patent-history");
        const data = await response.json();
        setPatents(data);
      } catch (error) {
        console.error("Failed to fetch patent history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p>Loading patent history...</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-[#E1F4F3] min-h-screen text-[#333333]">
      <h1 className="text-3xl font-bold mb-6">Retrieved Patent History</h1>
      {patents.length === 0 ? (
        <p>No patents retrieved yet.</p>
      ) : (
        <ul className="space-y-4">
          {patents.map((patent, index) => (
            <li key={index} className="bg-white p-4 rounded-2xl shadow-md">
              <p><strong>Patent ID:</strong> {patent.doc_id}</p>
              <p><strong>Title:</strong> {patent.title}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default GlobalHistory;
