import * as React from 'react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';
import { CarCard } from '../components/CarCard';
import { CarManager } from '../game/CarManager';

const carManager = new CarManager();
const CARS = carManager.getAllCars();

export const LobbyPage: React.FC = () => {
  const navigate = useNavigate();
  const { roomId, myId, players, myCarId, phase, toggleReady, setCarSelection, startGame } = useGameStore();

  const me = players[myId];
  const isHost = me?.isHost || false;
  const allReady = Object.values(players).every(p => p.isReady);

  useEffect(() => {
    if (!roomId) {
      navigate('/');
    }
    if (phase === 'COUNTDOWN' || phase === 'RACING') {
      navigate('/race');
    }
  }, [roomId, phase, navigate]);

  if (!me) return null;

  return (
    <div className="relative w-full h-full p-8 flex flex-col md:flex-row gap-8 overflow-hidden bg-bg">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle at 50% 50%, #b400ff 0%, transparent 50%)'
        }}
      />

      {/* Left Column: Players */}
      <div className="z-10 w-full md:w-1/3 flex flex-col gap-4">
        <GlassCard className="flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
            <h2 className="text-2xl text-primary">LOBBY</h2>
            <div className="bg-black/50 px-4 py-2 rounded font-display tracking-widest text-xl text-white">
              {roomId}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2">
            {Object.values(players).map(p => {
              const car = carManager.getCarDef(p.carId);
              return (
                <div 
                  key={p.id} 
                  className={`flex items-center justify-between p-3 rounded bg-black/40 border-l-4 ${p.isReady ? 'border-success' : 'border-error'}`}
                  style={{ borderColor: p.isReady ? '#00ffe0' : '#ff3366' }}
                >
                  <div className="flex items-center gap-3">
                    {p.isHost && <span className="text-yellow-400 text-xs">👑</span>}
                    <span className={`font-bold ${p.id === myId ? 'text-primary' : 'text-white'}`}>
                      {p.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs opacity-50">{car?.name}</span>
                    <span className={`text-xs px-2 py-1 rounded ${p.isReady ? 'bg-success/20 text-success' : 'bg-error/20 text-error'}`}>
                      {p.isReady ? 'READY' : 'WAITING'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-4">
            <NeonButton 
              color={me.isReady ? 'error' : 'success'} 
              onClick={toggleReady}
            >
              {me.isReady ? 'CANCEL READY' : 'READY UP'}
            </NeonButton>

            {isHost && (
              <NeonButton 
                color="primary" 
                onClick={startGame}
                disabled={!allReady}
                className={!allReady ? 'opacity-50 cursor-not-allowed' : ''}
              >
                START RACE
              </NeonButton>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Right Column: Car Selection */}
      <div className="z-10 w-full md:w-2/3 flex flex-col h-full">
        <GlassCard className="flex-1 overflow-y-auto">
          <h2 className="text-2xl text-secondary mb-6 border-b border-white/10 pb-4">SELECT VEHICLE</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {CARS.map(car => (
              <CarCard 
                key={car.id} 
                car={car} 
                isSelected={myCarId === car.id}
                onSelect={setCarSelection}
              />
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
