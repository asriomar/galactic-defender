import React from 'react';
import GameCanvas from './components/GameCanvas';

const App: React.FC = () => {
  return (
    <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      <GameCanvas />
      
      <div className="absolute bottom-4 text-slate-600/50 text-[10px] font-mono tracking-widest uppercase pointer-events-none select-none">
        Galactic Defense Force • Sys.Ver.2.4
      </div>
    </div>
  );
};

export default App;