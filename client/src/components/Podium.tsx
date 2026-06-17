import * as React from 'react';
import { motion } from 'framer-motion';
import { PlayerState, CarDef } from '../types/game';
import { GlassCard } from './GlassCard';

interface PodiumProps {
  players: Record<string, PlayerState>;
  cars: Record<string, CarDef>;
  myId: string;
}

export const Podium: React.FC<PodiumProps> = ({ players, cars, myId }) => {
  const sortedPlayers = Object.values(players).sort((a, b) => {
    // If both finished, compare finish times
    if (a.finishTime !== null && b.finishTime !== null) {
      return a.finishTime - b.finishTime;
    }
    // If only one finished, they win
    if (a.finishTime !== null) return -1;
    if (b.finishTime !== null) return 1;
    
    // Fallback if neither finished (shouldn't happen on this screen)
    if (a.lap !== b.lap) return b.lap - a.lap;
    return b.currentCheckpoint - a.currentCheckpoint;
  });



  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-screen p-8 z-10 relative">
      <motion.h1 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl font-display font-bold mb-12 text-center text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary"
        style={{ filter: 'drop-shadow(0 0 10px rgba(0, 212, 255, 0.5))' }}
      >
        RACE RESULTS
      </motion.h1>

      {/* Top 3 Podium (Visual) */}
      <div className="flex items-end justify-center h-64 gap-4 mb-12">
        {/* 2nd Place */}
        {sortedPlayers[1] && (
          <PodiumPlace player={sortedPlayers[1]} place={2} height={160} color="#c0c0c0" car={cars[sortedPlayers[1].carId]} />
        )}
        
        {/* 1st Place */}
        {sortedPlayers[0] && (
          <PodiumPlace player={sortedPlayers[0]} place={1} height={220} color="#ffd700" car={cars[sortedPlayers[0].carId]} />
        )}

        {/* 3rd Place */}
        {sortedPlayers[2] && (
          <PodiumPlace player={sortedPlayers[2]} place={3} height={120} color="#cd7f32" car={cars[sortedPlayers[2].carId]} />
        )}
      </div>

      {/* Full Leaderboard */}
      <GlassCard className="w-full bg-opacity-80">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-700 text-gray-400 font-display">
              <th className="py-4 px-4">POS</th>
              <th className="py-4 px-4">DRIVER</th>
              <th className="py-4 px-4">VEHICLE</th>
              <th className="py-4 px-4 text-right">TIME</th>
            </tr>
          </thead>
          <tbody>
            {sortedPlayers.map((p, index) => {
              const car = cars[p.carId];
              return (
                <motion.tr 
                  key={p.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`border-b border-gray-800/50 ${p.id === myId ? 'bg-primary/10' : ''}`}
                >
                  <td className="py-4 px-4 font-display font-bold" style={{ color: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#fff' }}>
                    {index + 1}
                  </td>
                  <td className="py-4 px-4 font-bold">
                    {p.name} {p.id === myId && '(YOU)'}
                  </td>
                  <td className="py-4 px-4" style={{ color: car?.glowColor || '#fff' }}>
                    {car?.name || 'Unknown'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono">
                    {/* Fake relative time for demo if we don't have real duration */}
                    {p.finishTime ? 'FINISHED' : 'DNF'}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
};

const PodiumPlace = ({ player, place, height, color, car }: { player: PlayerState, place: number, height: number, color: string, car: CarDef }) => (
  <motion.div 
    initial={{ y: 100, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay: 0.5 + (3 - place) * 0.2, type: 'spring' }}
    className="flex flex-col items-center justify-end w-32"
  >
    <div className="mb-4 text-center">
      <div className="font-bold text-lg truncate w-32">{player.name}</div>
      <div className="text-xs" style={{ color: car?.glowColor }}>{car?.name}</div>
    </div>
    <div 
      className="w-full flex items-start justify-center pt-4 rounded-t-lg relative overflow-hidden"
      style={{ 
        height: `${height}px`,
        background: `linear-gradient(to top, rgba(5,10,26,0.9), ${color}40)`,
        borderTop: `2px solid ${color}`,
        borderLeft: `1px solid ${color}40`,
        borderRight: `1px solid ${color}40`,
        boxShadow: `0 -10px 30px ${color}40`
      }}
    >
      <div className="font-display text-4xl font-black" style={{ color, textShadow: `0 0 10px ${color}` }}>
        {place}
      </div>
    </div>
  </motion.div>
);
