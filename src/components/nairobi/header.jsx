import React, { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import Logo from '../../assets/logo.png';

const Header = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [location, setLocation] = useState({ city: 'Loading...', area: '' });

  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);


  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Reverse geocoding using OpenStreetMap Nominatim
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.village || 'Unknown';
            const area = data.address.suburb || data.address.neighbourhood || '';
            setLocation({ city, area });
          } catch (err) {
            console.error('Error fetching location name:', err);
            setLocation({ city: 'Unknown', area: '' });
          }
        },
        (error) => {
          console.warn('Geolocation not allowed or unavailable.', error);
          setLocation({ city: 'Nairobi', area: 'Upperhill' }); 
        }
      );
    }
  }, []);

  
  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second : '2-digit',
    hour12: true,
  });
  const formattedDay = currentTime.toLocaleDateString([], { weekday: 'long' });

  return (
    <header className="h-[70px] w-full bg-white shadow-sm px-6 flex items-center justify-between">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center border-2 border-yellow-400">
          <img src={Logo} alt='NCC' className='w-full h-full object-contain' />
        </div>
        <div className="flex flex-col justify-center leading-tight">
          <h1 className="text-[23px] font-bold text-green-1000">NAIROBI</h1>
          <h2 className="text-[15px] font-bold text-green-1000">CITY COUNTY</h2>
          <p className="text-[9px] text-green-700">Let's Make Nairobi work</p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex flex-col items-end justify-center gap-0">
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span className="font-bold text-gray-900">{location.city}</span>
        </div>
        <span className="text-gray-600 text-sm">{location.area}</span>
        <span className="font-semibold text-sm">{`${formattedDay} ${formattedTime}`}</span>
      </div>
    </header>
  );
};

export default Header;
