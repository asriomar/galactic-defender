import React, { useRef, useState } from 'react';
import { GameState, LeaderboardEntry } from '../types';
import { Heart, Zap, Crosshair, RotateCcw, Trash2, Shield, Pause, Play, LogOut, Target, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Info, X, Keyboard, Smartphone } from 'lucide-react';

interface UIOverlayProps {
  gameState: GameState;
  score: number;
  health: number;
  weaponLevel: number;
  hasShield: boolean;
  leaderboard: LeaderboardEntry[];
  onStart: () => void;
  onPause: () => void;
  onQuit: () => void;
  onResetLeaderboard: () => void;
  onMobileMove: (x: number, y: number) => void;
  onMobileShoot: (shooting: boolean) => void;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  gameState, score, health, weaponLevel, hasShield, leaderboard, 
  onStart, onPause, onQuit, onResetLeaderboard, onMobileMove, onMobileShoot 
}) => {
  
  const dPadRef = useRef<HTMLDivElement>(null);
  const [activeKeys, setActiveKeys] = useState({ up: false, down: false, left: false, right: false });
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const handleDPadTouch = (e: React.TouchEvent) => {
    if (!dPadRef.current) return;
    e.preventDefault(); 
    e.stopPropagation(); // Prevent interference with other elements

    // CRITICAL FIX: Use targetTouches[0] to get the touch SPECIFIC to this element.
    // e.touches[0] would return the Fire button touch if it was pressed first.
    const touch = e.targetTouches[0];
    
    if (!touch) return;
    
    const rect = dPadRef.current.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;

    // Map touch position to grid (3x3)
    // 0,0  1,0  2,0
    // 0,1  1,1  2,1
    // 0,2  1,2  2,2
    
    const col = Math.floor((x / w) * 3);
    const row = Math.floor((y / h) * 3);

    let moveX = 0;
    let moveY = 0;
    const newActive = { up: false, down: false, left: false, right: false };

    // Logic for 3x3 grid D-Pad
    // Bounds check to ensure we don't read touches slightly outside as valid if the browser reports them
    if (col >= 0 && col <= 2 && row >= 0 && row <= 2) {
        if (row === 0) { moveY = -1; newActive.up = true; }
        else if (row === 2) { moveY = 1; newActive.down = true; }

        if (col === 0) { moveX = -1; newActive.left = true; }
        else if (col === 2) { moveX = 1; newActive.right = true; }
    }

    setActiveKeys(newActive);
    onMobileMove(moveX, moveY);
  };

  const handleDPadEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveKeys({ up: false, down: false, left: false, right: false });
    onMobileMove(0, 0);
  };

  const handleFireStart = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onMobileShoot(true);
  };

  const handleFireEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onMobileShoot(false);
  };

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center pointer-events-none font-sans">
      
      {/* HUD */}
      {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
        <>
          <div className="absolute top-0 w-full p-4 flex justify-between items-start text-white max-w-6xl pointer-events-auto z-50">
            <div className="flex flex-col gap-2">
              {/* Health Bar */}
              <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur p-2 rounded border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                <div className="w-32 md:w-48 h-3 bg-slate-800 rounded-full overflow-hidden border border-white/10">
                  <div 
                    className={`h-full transition-all duration-300 ${health > 30 ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-rose-500 animate-pulse'}`} 
                    style={{ width: `${health}%` }}
                  />
                </div>
              </div>
              
              {/* Stats Row */}
              <div className="flex gap-2">
                <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur p-2 rounded border border-cyan-500/30 w-max">
                    <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-1.5 h-3 rounded-sm ${i < weaponLevel ? 'bg-yellow-400 shadow-[0_0_5px_rgba(250,204,21,0.8)]' : 'bg-slate-700'}`} />
                    ))}
                    </div>
                </div>
                
                <div className={`flex items-center gap-2 bg-slate-900/80 backdrop-blur p-2 rounded border transition-colors duration-300 ${hasShield ? 'border-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]' : 'border-slate-700 opacity-50'}`}>
                    <Shield className={`w-4 h-4 ${hasShield ? 'text-blue-400 fill-blue-400' : 'text-slate-500'}`} />
                </div>
              </div>
            </div>

            <div className="flex gap-2 md:gap-4 items-start">
                <div className="bg-slate-900/80 backdrop-blur px-4 py-2 rounded border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                   <span className="font-mono text-xl md:text-2xl font-black text-cyan-400 tracking-widest">
                     {score.toString().padStart(7, '0')}
                   </span>
                </div>
                
                <button 
                  onClick={onPause}
                  className="bg-slate-900/80 hover:bg-cyan-900/50 backdrop-blur p-2 md:p-3 rounded border border-cyan-500/30 text-cyan-400 hover:text-white transition-all active:scale-95 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                  aria-label="Pause Game"
                >
                   {gameState === GameState.PAUSED ? <Play className="w-5 h-5 fill-current"/> : <Pause className="w-5 h-5 fill-current"/>}
                </button>
            </div>
          </div>

          {/* Mobile Controls Overlay */}
          {gameState === GameState.PLAYING && (
            <div className="absolute inset-0 w-full h-full pointer-events-auto md:hidden z-40">
              
              {/* D-PAD (Bottom Left) */}
              <div 
                ref={dPadRef}
                className="absolute bottom-6 left-6 w-48 h-48 touch-none"
                onTouchStart={handleDPadTouch}
                onTouchMove={handleDPadTouch}
                onTouchEnd={handleDPadEnd}
                onTouchCancel={handleDPadEnd}
              >
                 {/* Grid Layout for D-Pad */}
                 <div className="w-full h-full grid grid-cols-3 grid-rows-3 gap-1">
                    {/* Row 0 */}
                    <div className="col-start-2 row-start-1 flex justify-center items-center">
                        <div className={`w-14 h-14 rounded bg-slate-800/80 border border-cyan-500/30 flex items-center justify-center transition-all ${activeKeys.up ? 'bg-cyan-500/50 scale-95 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : ''}`}>
                             <ChevronUp className="w-8 h-8 text-cyan-100" />
                        </div>
                    </div>

                    {/* Row 1 */}
                    <div className="col-start-1 row-start-2 flex justify-center items-center">
                         <div className={`w-14 h-14 rounded bg-slate-800/80 border border-cyan-500/30 flex items-center justify-center transition-all ${activeKeys.left ? 'bg-cyan-500/50 scale-95 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : ''}`}>
                             <ChevronLeft className="w-8 h-8 text-cyan-100" />
                        </div>
                    </div>
                    {/* Center (Deadzone visual) */}
                    <div className="col-start-2 row-start-2 flex justify-center items-center">
                        <div className="w-4 h-4 rounded-full bg-slate-700/50"></div>
                    </div>
                    <div className="col-start-3 row-start-2 flex justify-center items-center">
                        <div className={`w-14 h-14 rounded bg-slate-800/80 border border-cyan-500/30 flex items-center justify-center transition-all ${activeKeys.right ? 'bg-cyan-500/50 scale-95 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : ''}`}>
                             <ChevronRight className="w-8 h-8 text-cyan-100" />
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="col-start-2 row-start-3 flex justify-center items-center">
                        <div className={`w-14 h-14 rounded bg-slate-800/80 border border-cyan-500/30 flex items-center justify-center transition-all ${activeKeys.down ? 'bg-cyan-500/50 scale-95 shadow-[0_0_15px_rgba(6,182,212,0.5)]' : ''}`}>
                             <ChevronDown className="w-8 h-8 text-cyan-100" />
                        </div>
                    </div>
                 </div>
              </div>

              {/* Fire Button (Bottom Right) */}
              <div 
                className="absolute bottom-8 right-8 touch-none"
                onTouchStart={handleFireStart}
                onTouchEnd={handleFireEnd}
                onTouchCancel={handleFireEnd}
              >
                <div className="w-24 h-24 bg-rose-500/20 rounded-full border-2 border-rose-500/50 flex items-center justify-center active:bg-rose-500/50 active:scale-95 transition-all backdrop-blur-sm shadow-[0_0_30px_rgba(244,63,94,0.3)] animate-pulse">
                  <Target className="w-10 h-10 text-rose-300" />
                </div>
              </div>
              
              {/* Hints */}
              <div className="absolute bottom-2 w-full text-center text-cyan-500/20 text-[10px] font-mono pointer-events-none">
                   MOBILE CONTROL SYSTEM ENGAGED
              </div>
            </div>
          )}
        </>
      )}

      {/* Start Screen */}
      {gameState === GameState.START && !showHowToPlay && (
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-lg border border-cyan-500/50 p-8 md:p-12 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.2)] text-center max-w-md w-[90%] animate-in zoom-in-95 duration-300 relative overflow-hidden z-50">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
          
          <div className="mb-6 flex justify-center relative">
             <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full"></div>
             <Crosshair className="w-20 h-20 text-cyan-400 relative z-10 animate-spin-slow" />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 to-blue-600 mb-2 tracking-tighter uppercase italic">
            Galactic<br/>Defender
          </h1>
          <p className="text-cyan-200/70 mb-8 font-mono text-sm tracking-widest uppercase">Defend the Outer Rim</p>
          
          {leaderboard.length > 0 && (
            <div className="mb-6 bg-slate-950/50 p-4 rounded border border-slate-800">
              <div className="text-xs text-cyan-500 uppercase mb-3 flex justify-between items-center font-bold tracking-wider">
                <span>High Command</span>
                <button onClick={onResetLeaderboard} className="p-1 hover:text-rose-400 transition-colors"><Trash2 className="w-3 h-3"/></button>
              </div>
              {leaderboard.map((entry, i) => (
                <div key={i} className="flex justify-between text-sm font-mono text-slate-300 border-b border-slate-800 py-1.5 last:border-0">
                  <span className="text-slate-500">#{i+1}</span>
                  <span className="text-yellow-400 shadow-yellow-400/20 drop-shadow">{entry.score}</span>
                </div>
              ))}
            </div>
          )}

          <button 
            onClick={onStart}
            className="group relative w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded text-lg tracking-widest overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.6)]"
          >
            <span className="relative z-10">INITIATE LAUNCH</span>
            <div className="absolute inset-0 h-full w-full scale-0 rounded transition-all duration-300 group-hover:scale-100 group-hover:bg-cyan-400/20"></div>
          </button>

          <button 
            onClick={() => setShowHowToPlay(true)}
            className="mt-4 w-full flex justify-center items-center gap-2 text-cyan-400 hover:text-white text-xs font-mono tracking-widest opacity-70 hover:opacity-100 transition-opacity uppercase py-2"
          >
             <Info className="w-4 h-4" /> Mission Intel
          </button>
        </div>
      )}

      {/* How to Play / Mission Briefing */}
      {gameState === GameState.START && showHowToPlay && (
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-lg border border-cyan-500/50 p-6 md:p-8 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.2)] max-w-2xl w-[95%] h-[80vh] md:h-auto overflow-y-auto animate-in zoom-in-95 duration-300 relative z-50">
            <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
                <h2 className="text-2xl font-black text-cyan-400 uppercase tracking-widest">Mission Intel</h2>
                <button onClick={() => setShowHowToPlay(false)} className="text-slate-500 hover:text-white transition-colors"><X /></button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Controls Section */}
                <div>
                    <h3 className="text-white font-bold uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                        <Keyboard className="w-4 h-4 text-cyan-500"/> Flight Controls
                    </h3>
                    
                    <div className="mb-4">
                        <div className="text-xs text-cyan-300 uppercase mb-2 tracking-wider">Desktop</div>
                        <div className="flex gap-2 items-center mb-2">
                            <div className="flex gap-1">
                                <div className="w-8 h-8 border border-slate-600 rounded flex items-center justify-center text-slate-400 font-mono text-xs">W</div>
                                <div className="w-8 h-8 border border-slate-600 rounded flex items-center justify-center text-slate-400 font-mono text-xs">A</div>
                                <div className="w-8 h-8 border border-slate-600 rounded flex items-center justify-center text-slate-400 font-mono text-xs">S</div>
                                <div className="w-8 h-8 border border-slate-600 rounded flex items-center justify-center text-slate-400 font-mono text-xs">D</div>
                            </div>
                            <span className="text-slate-500 text-xs">Movement</span>
                        </div>
                        <div className="flex gap-2 items-center">
                             <div className="w-20 h-8 border border-slate-600 rounded flex items-center justify-center text-slate-400 font-mono text-xs">SPACE</div>
                             <span className="text-slate-500 text-xs">Fire Weapon</span>
                        </div>
                    </div>

                    <div>
                        <div className="text-xs text-cyan-300 uppercase mb-2 tracking-wider">Mobile</div>
                        <div className="flex items-center gap-3 mb-2">
                            <Smartphone className="w-5 h-5 text-slate-500" />
                            <span className="text-slate-400 text-xs">Use On-Screen D-Pad & Fire Button</span>
                        </div>
                    </div>
                </div>

                {/* Powerups Section */}
                <div>
                    <h3 className="text-white font-bold uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
                        <Zap className="w-4 h-4 text-emerald-500"/> Supply Drops
                    </h3>
                    <div className="space-y-3">
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-white font-bold font-mono clip-hexagon">W</div>
                             <div>
                                 <div className="text-emerald-400 text-xs font-bold uppercase">Weapon Upgrade</div>
                                 <div className="text-slate-500 text-[10px] leading-tight">Enhances fire rate and bullet spread.</div>
                             </div>
                         </div>
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-white font-bold font-mono clip-hexagon">S</div>
                             <div>
                                 <div className="text-emerald-400 text-xs font-bold uppercase">Speed Boost</div>
                                 <div className="text-slate-500 text-[10px] leading-tight">Increases maneuverability engines.</div>
                             </div>
                         </div>
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-white font-bold font-mono clip-hexagon">H</div>
                             <div>
                                 <div className="text-emerald-400 text-xs font-bold uppercase">Hull Repair</div>
                                 <div className="text-slate-500 text-[10px] leading-tight">Restores +25 Integrity.</div>
                             </div>
                         </div>
                         <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-white font-bold font-mono clip-hexagon">O</div>
                             <div>
                                 <div className="text-emerald-400 text-xs font-bold uppercase">Deflector Shield</div>
                                 <div className="text-slate-500 text-[10px] leading-tight">Absorbs one critical hit.</div>
                             </div>
                         </div>
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
                 <div className="text-xs text-rose-400 uppercase font-bold mb-1">⚠️ Warning</div>
                 <p className="text-slate-400 text-xs">Massive Dreadnought Class signals detected every 1000 points. Prepared for heavy resistance.</p>
            </div>
            
            <button onClick={() => setShowHowToPlay(false)} className="w-full mt-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded uppercase tracking-widest transition-colors border border-slate-700">
                Acknowledged
            </button>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === GameState.GAME_OVER && (
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur border-2 border-rose-500/50 p-10 rounded-xl shadow-[0_0_50px_rgba(244,63,94,0.3)] text-center w-[90%] max-w-md animate-in fade-in zoom-in duration-300 z-50">
          <h2 className="text-5xl font-black text-rose-500 mb-2 uppercase tracking-widest drop-shadow-[0_0_10px_rgba(244,63,94,0.5)]">CRITICAL<br/>FAILURE</h2>
          <p className="text-rose-200/50 text-sm mb-8 font-mono tracking-wider">Signal Lost</p>
          
          <div className="bg-slate-950/50 p-6 rounded-lg mb-8 border border-slate-800">
             <div className="text-xs text-slate-500 uppercase mb-2 tracking-widest">Mission Score</div>
             <div className="text-6xl font-mono font-bold text-white tracking-widest drop-shadow-lg">
               {score}
             </div>
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={onStart}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded shadow-lg shadow-rose-900/40 flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <RotateCcw className="w-4 h-4" /> Reboot System
            </button>
            
            <button 
              onClick={onQuit}
              className="w-full py-2 bg-transparent border border-slate-700 hover:bg-slate-800 text-slate-400 hover:text-white font-bold rounded text-xs uppercase tracking-wider transition-colors"
            >
              Abort to Menu
            </button>
          </div>
        </div>
      )}

      {/* Pause Screen */}
      {gameState === GameState.PAUSED && (
        <div className="pointer-events-auto bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 p-12 rounded-xl shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in-95 z-50">
           <h2 className="text-4xl font-black tracking-[0.5em] text-white text-center drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">SYSTEM<br/>PAUSED</h2>
           
           <button 
              onClick={onPause}
              className="w-full py-3 px-8 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 uppercase tracking-widest transition-all hover:scale-105"
            >
              <Play className="w-4 h-4 fill-current" /> Resume Mission
            </button>

            <button 
              onClick={onQuit}
              className="w-full py-3 px-8 bg-transparent border border-rose-500/50 hover:bg-rose-500/20 text-rose-400 font-bold rounded flex items-center justify-center gap-2 uppercase tracking-widest transition-all"
            >
              <LogOut className="w-4 h-4" /> Abort Mission
            </button>
        </div>
      )}

    </div>
  );
};

export default UIOverlay;