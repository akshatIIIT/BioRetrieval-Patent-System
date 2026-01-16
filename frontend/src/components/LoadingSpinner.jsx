

import React from "react";

export default function LoadingSpinner() {
  // Update the image paths below as needed
  const topLeftLogo = "../assets/logos dreamrs 1.png";        // Top left logo
  const topRightLogo = "../assets/image 35.png";         // Top right logo
  const mainGraphic = "../assets/photo.jpg";    // Center-left illustration or prof photo

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* TOP: Logos Left and Right */}
      <div className="w-full flex items-center justify-between px-2 py-4 bg-slate-300 shadow-sm">
        <img src={topLeftLogo} alt="Left Logo" className="h-16 w-auto" />
        <img src={topRightLogo} alt="Right Logo" className="h-16 w-auto" />
      </div>

      {/* MAIN HERO SECTION */}
      <div className="flex flex-col md:flex-row items-center justify-center flex-1 w-full px-8 pb-8">
        {/* LEFT: Main Graphic / Photo */}
        <div className="flex-1 flex justify-center items-center pr-0 md:pr-20">
          <img
            src={mainGraphic}
            alt="Bio Illustration or Prof Photo"
            className="w-80 h-80 md:w-96 md:h-96 object-cover rounded-3xl shadow-xl bg-gray-50 "
          />
        </div>

        {/* RIGHT: Heading, Subheading, Loader */}
        <div className="flex-1 flex flex-col items-start justify-center pl-0 md:pl-16 mt-10 md:mt-0">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
            BIO-INSPIRED <br />
            PATENT RETRIEVAL SYSTEM
          </h1>
          <p className="text-lg text-gray-700 mb-6 font-medium">
            By Dreamrs Labs
          </p>
          <div className="text-base text-gray-600 mb-8">
            Join to collaborate, share, and showcase innovative projects across various disciplines.
            <br />
            <br />
            Explore resources to enhance your learning and development journey.
          </div>
          {/* Loading Spinner */}
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-green-400 border-opacity-70 mr-4"></div>
            <span className="text-gray-800 font-semibold text-lg">
              Analyzing SBP Data... <span className="animate-pulse">Please wait</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

