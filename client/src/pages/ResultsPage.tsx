import * as React from 'react';
import { useGameStore } from '../store/gameStore';
import { Podium } from '../components/Podium';
import { NeonButton } from '../components/NeonButton';
import { CarManager } from '../game/CarManager';

const carManager = new CarManager();
const cars = carManager.getAllCars().reduce((acc, c) => ({...acc, [c.id]: c}), {});

export const ResultsPage: React.FC = () => {
  const { players, myId, disconnectFromSignaling } = useGameStore();

  const handleReturnToHome = () => {
    disconnectFromSignaling();
    // Refresh to clear all state is easiest for a P2P game without a persistent server
    window.location.href = '/'; 
  };

  return (
    <div className="relative w-full h-full overflow-y-auto bg-bg">
      <div className="absolute inset-0 z-0 opacity-30" 
           style={{ background: 'radial-gradient(circle at top, #00d4ff 0%, transparent 70%)' }} />
      
      <Podium players={players} cars={cars} myId={myId} />

      <div className="fixed bottom-8 w-full flex justify-center z-20">
        <NeonButton color="primary" onClick={handleReturnToHome}>
          MAIN MENU
        </NeonButton>
      </div>
    </div>
  );
};
