import React from "react";

const KeywordDisplay = ({ title, keywords }) => {
  return (
    <div className="mb-4">
      <h4 className="font-semibold text-lg mb-1">{title}</h4>
      <div className="flex flex-wrap gap-2">
        {keywords.map((kw, i) => (
          <span
            key={i}
            className="bg-gray-200 px-2 py-1 text-sm rounded shadow"
          >
            {kw}
          </span>
        ))}
      </div>
    </div>
  );
};

export default KeywordDisplay;