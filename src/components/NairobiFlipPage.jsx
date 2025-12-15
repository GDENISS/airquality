import React from "react";
import Header from "./nairobi/header";
import ComparisonImage from "./nairobi/ComparisonImage";
import DecorativePattern from "./nairobi/DecorativePattern";
import FlipButton from "./nairobi/FlipButton";

export default function NairobiFlipPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <FlipButton />

      {/* <main className="relative h-[calc(100vh-120px)] overflow-hidden">
      
        <div className="absolute inset-0 flex">
          <div className="w-1/2 relative">
            <ComparisonImage side="left" imageType="before" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 pointer-events-none" />
          </div>

          <div className="w-1/2 relative">
            <ComparisonImage side="right" imageType="after" />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-white/20 pointer-events-none" />
          </div>
        </div>

       
        <div
          className="absolute top-0 left-1/2 w-24 h-full bg-gradient-to-b from-white via-gray-100 to-white shadow-2xl pointer-events-none"
          style={{ clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)" }}
        />
    
      
        <div className="absolute inset-0 flex items-center justify-center">
          <FlipButton />
        </div>

        
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-green-900 to-transparent pointer-events-none" />

       
        <DecorativePattern />
      </main>*/}
    </div> 
  );
}
