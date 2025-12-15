import React, { useState, useEffect } from "react";
import { Home, Map, ChevronLeft, ChevronRight, ChartLine, HandHeart } from "lucide-react";
import NairobiFlipPage from "@/components/NairobiFlipPage";
import { ArcGISScene } from "@/components/arcgis/ArcGISScene";
import NDVIChart from "./components/data_analysis/NDVIChart";
import CrowdSourceMap from "./components/crowdsource/CrowdSourceMap";

/** Floating Navigation Bar */
function FloatingNav({ currentPage, onNavigate }) {
  const navItems = [
    { id: 0, label: "Home", icon: Home },
    { id: 1, label: "Map", icon: Map },
    { id: 2, label: "Charts", icon: ChartLine },
    { id: 3, label: "Let's Flip It", icon: HandHeart }
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-3 duration-500">
      <div className="bg-green-800 rounded-full shadow-lg border border-green-700 px-4 py-2 flex items-center gap-2">

        {/* Previous */}
        <button
          onClick={() => onNavigate(currentPage - 1)}
          disabled={currentPage === 0}
          className={`p-1.5 rounded-full transition ${
            currentPage === 0 ? "opacity-40 cursor-not-allowed" : "hover:scale-110"
          }`}
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>

        {/* Nav buttons */}
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="group relative"
          >
            <div
              className={`p-2.5 rounded-xl shadow-md transition ${
                currentPage === item.id
                  ? "bg-yellow-400 border border-yellow-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_4px_10px_rgba(0,0,0,0.4)]"
                  : "bg-white/90 border border-white"
              }`}
            >
              <item.icon className="w-4 h-4 text-green-900" />
            </div>

            {/* Tooltip */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition">
              <div className="bg-green-900 text-white text-[10px] px-2 py-1 rounded-md whitespace-nowrap">
                {item.label}
              </div>
              <div className="w-1.5 h-1.5 bg-green-900 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
            </div>
          </button>
        ))}

        {/* Next */}
        <button
          onClick={() => onNavigate(currentPage + 1)}
          disabled={currentPage === navItems.length - 1}
          className={`p-1.5 rounded-full transition ${
            currentPage === navItems.length - 1
              ? "opacity-40 cursor-not-allowed"
              : "hover:scale-110"
          }`}
        >
          <ChevronRight className="w-4 h-4 text-yellow-400" />
        </button>

      </div>
    </div>
  );
}

/** Main App */
export default function App() {
  const [currentPage, setCurrentPage] = useState(0);

  const pages = [
    { id: 0, component: NairobiFlipPage },
    { id: 1, component: ArcGISScene },
    { id: 2, component: NDVIChart },
    { id: 3, component: CrowdSourceMap },
  ];

  const handleNavigate = (index) => {
    if (index >= 0 && index < pages.length) {
      setCurrentPage(index);
    }
  };

  
  useEffect(() => {
    const keyNav = (e) => {
      if (e.key === "ArrowLeft") handleNavigate(currentPage - 1);
      if (e.key === "ArrowRight") handleNavigate(currentPage + 1);
    };

    window.addEventListener("keydown", keyNav);
    return () => window.removeEventListener("keydown", keyNav);
  }, [currentPage]);

  const CurrentPageComponent = pages[currentPage].component;

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div className="w-full h-full transition">
        <CurrentPageComponent />
      </div>

      <FloatingNav currentPage={currentPage} onNavigate={handleNavigate} />
    </div>
  );
}
