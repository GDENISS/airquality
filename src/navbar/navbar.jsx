import React, { useState } from 'react';
import { Home, Map, ChevronLeft, ChevronRight, ChartLine } from 'lucide-react';
import NairobiFlipPage from '@/components/NairobiFlipPage';
import { ArcGISScene } from '@/components/arcgis/ArcGISScene';
import NDVIChart from '@/components/data_analysis/NDVIChart';



// Mock components - replace with your actual imports

// Floating Navigation Component
function FloatingNav({ currentPage, totalPages, onNavigate }) {
  const pages = [
    { id: 0, name: 'Home', icon: Home },
    { id: 1, name: 'Map', icon: Map },
    { id: 2, name: 'Analytics', icon: ChartLine },
  ];

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white/90 backdrop-blur-lg rounded-full shadow-2xl border border-white/20 px-6 py-3 flex items-center gap-4">
        {/* Previous Button */}
        <button
          onClick={() => onNavigate(currentPage - 1)}
          disabled={currentPage === 0}
          className={`p-2 rounded-full transition-all duration-200 ${
            currentPage === 0
              ? 'opacity-30 cursor-not-allowed'
              : 'hover:bg-gray-100 hover:scale-110 active:scale-95'
          }`}
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>

        {/* Page Indicators */}
        <div className="flex items-center gap-3">
          {pages.map((page) => {
            const Icon = page.icon;
            const isActive = currentPage === page.id;
            
            return (
              <button
                key={page.id}
                onClick={() => onNavigate(page.id)}
                className={`relative group transition-all duration-300 ${
                  isActive ? 'scale-110' : 'scale-100 hover:scale-105'
                }`}
              >
                {/* Icon Container */}
                <div
                  className={`p-3 rounded-2xl transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-green shadow-lg'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-gray-600'
                    }`}
                  />
                </div>

                {/* Tooltip */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                  <div className="bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg whitespace-nowrap">
                    {page.name}
                  </div>
                  <div className="w-2 h-2 bg-gray-900 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                </div>

                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => onNavigate(currentPage + 1)}
          disabled={currentPage === totalPages - 1}
          className={`p-2 rounded-full transition-all duration-200 ${
            currentPage === totalPages - 1
              ? 'opacity-30 cursor-not-allowed'
              : 'hover:bg-gray-100 hover:scale-110 active:scale-95'
          }`}
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      </div>

      {/* Page Counter */}
      <div className="absolute -top-10 left-1/2 -translate-x-1/2">
        <div className="bg-gray-900/80 backdrop-blur text-white text-xs px-3 py-1 rounded-full">
          {currentPage + 1} / {totalPages}
        </div>
      </div>
    </div>
  );
}

// Main App Component
export default function App() {
  const [currentPage, setCurrentPage] = useState(0);
  
  const pages = [
    { id: 0, component: NairobiFlipPage },
    { id: 1, component: ArcGISScene },
    { id: 2, component: NDVIChart },
  ];

  const handleNavigate = (pageIndex) => {
    if (pageIndex >= 0 && pageIndex < pages.length) {
      setCurrentPage(pageIndex);
    }
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        handleNavigate(currentPage - 1);
      } else if (e.key === 'ArrowRight') {
        handleNavigate(currentPage + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  const CurrentPageComponent = pages[currentPage].component;

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Page Content with Slide Animation */}
      <div className="w-full h-full transition-all duration-500 ease-in-out">
        <CurrentPageComponent />
      </div>

      {/* Floating Navigation */}
      <FloatingNav
        currentPage={currentPage}
        totalPages={pages.length}
        onNavigate={handleNavigate}
      />

      {/* Swipe Indicators (Optional) */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 opacity-20 hover:opacity-60 transition-opacity pointer-events-none">
        <ChevronLeft className="w-8 h-8 text-white animate-pulse" />
      </div>
      <div className="fixed right-8 top-1/2 -translate-y-1/2 opacity-20 hover:opacity-60 transition-opacity pointer-events-none">
        <ChevronRight className="w-8 h-8 text-white animate-pulse" />
      </div>
    </div>
  );
}