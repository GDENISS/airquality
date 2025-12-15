import {React} from 'react'

const DecorativePattern = () => (
  <div className="absolute bottom-0 right-0 w-64 h-32 overflow-hidden">
    <div className="flex gap-2">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <div className="w-16 h-16 bg-green-800 transform rotate-45"></div>
          <div className="w-16 h-16 bg-yellow-400 transform rotate-45"></div>
        </div>
      ))}
    </div>
  </div>
);

export default DecorativePattern;