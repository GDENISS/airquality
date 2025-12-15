import React from "react";

const ComparisonImage = ({ side }) => {
  const bgClass = side === "left"
    ? "bg-gradient-to-br from-gray-400 via-gray-300 to-gray-200"
    : "bg-gradient-to-br from-blue-100 via-green-50 to-blue-50";

  return (
    <div className={`relative h-full ${bgClass}`}>

      {/* Decorative texture layer */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="h-full w-full bg-cover bg-center bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiM4OGIiLz48L3N2Zz4=')]" />
      </div>

      {/* Main overlay content */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          {side === "left" ? (
            <>
              <div className="text-6xl mb-4">🚗🚌</div>
              <h2 className="text-gray-800 font-bold text-xl mb-1">Polluted Roads</h2>
              <p className="text-gray-700 text-sm">Heavy Traffic</p>
            </>
          ) : (
            <>
              <div className="text-6xl mb-4">🚴🌳</div>
              <h2 className="text-green-800 font-bold text-xl mb-1">Clean Streets</h2>
              <p className="text-green-700 text-sm">Sustainable Transport</p>
            </>
          )}
        </div>
      </div>

    </div>
  );
};

export default ComparisonImage;
