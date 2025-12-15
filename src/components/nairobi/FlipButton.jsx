import React, { useState } from 'react';
import Clean from '../../assets/clean.jpg';
import Pollution from '../../assets/pollution.jpg';
import Background from '../../assets/sharp1.jpg'
const FlipButton = () => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="h-screen flex items-center justify-center p-8 bg-cover bg-center "
  style={{ backgroundImage: `url(${Background})` }}>
        
      <div style={{ perspective: '2000px' }} className="w-full max-w-md">
        <div
          className={`relative w-[400px] aspect-[4/3] transition-all duration-1000 ease-out cursor-pointer ${
            isFlipped ? 'rotate-x-180' : ''
          }`}
          onClick={handleFlip}
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateX(180deg)' : 'rotateX(0deg)',
          }}
        >
    
          <div
            className="absolute inset-0 rounded-3xl shadow-2xl overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            <div className="relative w-full h-full bg-gray-900">
            
              <div 
                className="absolute inset-0"
                style={{
                  backgroundImage: `url(${Pollution})`,
                  backgroundSize: 'fill',
                  backgroundPosition: 'center'
                }}
              >
            
                <div className="absolute inset-0 bg-black/5"></div>
              </div>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                <div className="bg-black/5 backdrop-blur-[2px] rounded-2xl p-8 text-center border border-green-200">
                  <h2 className="text-5xl font-bold text-white mb-3">LET'S</h2>
                  <p className="text-white text-lg tracking-wide">FLIP IT!</p>
                </div>
              </div>
              <div className="absolute top-6 left-8 w-4 h-8 bg-amber-200 rounded-r-full"></div>
              <div className="absolute top-6 right-8 w-4 h-8 bg-amber-200 rounded-l-full"></div>
            </div>
          </div>

          <div
            className="absolute inset-0 rounded-3xl shadow-4xl overflow-hidden"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateX(180deg)',
            }}
          >
            <div className="relative w-full h-full bg-emerald-500">
              <div 
                className="absolute inset-0"
                
                style={{
                  backgroundImage: `url(${Clean})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <div className="absolute inset-0 bg-white/10"></div>
              </div>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                <div className="bg-white/5 backdrop-blur-[2px] rounded-2xl p-8 text-center border border-green-200">
                  <h2 className="text-5xl font-bold text-white mb-3">ZERO</h2>
                  <p className="text-white text-lg tracking-wide">Pollution</p>
                </div>
              </div>

              <div className="absolute top-6 left-8 w-4 h-8 bg-amber-200 rounded-r-full"></div>
              <div className="absolute top-6 right-8 w-4 h-8 bg-amber-200 rounded-l-full"></div>
            </div>
          </div>

          <div 
            className="absolute -inset-1 -z-10 rounded-5xl"
            style={{
              background: 'linear-gradient(145deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
              filter: 'blur(10px)',
            }}
          ></div>
        </div>

        <div className="text-center mt-2">
          <p className="text-black bottom-10 text-sm font-medium">Tap to flip the future</p>
        </div>
      </div>

      <style>{`
        .rotate-x-180 {
          transform: rotateX(180deg);
        }
      `}</style>
    </div>
  );
};

export default FlipButton;