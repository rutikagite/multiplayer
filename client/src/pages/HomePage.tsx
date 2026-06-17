import * as React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { GlassCard } from '../components/GlassCard';
import { NeonButton } from '../components/NeonButton';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { createRoom, joinRoom } = useGameStore();
  const [playerName, setPlayerName] = useState('Racer_' + Math.floor(Math.random() * 1000));
  const [roomCode, setRoomCode] = useState('');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');

  // Listen for room join success (via store update)
  React.useEffect(() => {
    const unsub = useGameStore.subscribe((state, prevState) => {
      if (state.roomId && !prevState.roomId) {
        navigate('/lobby');
      }
    });
    return unsub;
  }, [navigate]);

  const handleCreateRoom = () => {
    if (!playerName.trim()) return;
    createRoom(playerName);
  };

  const handleJoinRoom = () => {
    if (!playerName.trim() || !roomCode.trim()) return;
    joinRoom(roomCode, playerName);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
      <AnimatedBackground />

      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, type: 'spring' }}
        className="z-10 text-center mb-12"
      >
        <h1 
          className="text-7xl font-display font-black tracking-tighter italic mb-4"
          style={{ 
            color: 'transparent',
            WebkitTextStroke: '2px #00d4ff',
            textShadow: '0 0 20px rgba(0, 212, 255, 0.5), 4px 4px 0 #b400ff'
          }}
        >
          AQUA RACE
        </h1>
        <p className="text-xl text-primary font-light tracking-widest uppercase">Neon Cyberpunk Multiplayer</p>
      </motion.div>

      <div className="z-10 w-full max-w-md">
        <GlassCard>
          {mode === 'menu' && (
            <div className="flex flex-col gap-6">
              <NeonButton color="primary" onClick={() => setMode('create')}>
                Create Room
              </NeonButton>
              <NeonButton color="secondary" onClick={() => setMode('join')}>
                Join Room
              </NeonButton>
            </div>
          )}

          {mode === 'create' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
              <h2 className="text-xl text-center mb-2">HOST A RACE</h2>
              <input 
                type="text" 
                placeholder="Enter your name" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={12}
                className="w-full text-center text-lg uppercase"
              />
              <div className="flex gap-4 mt-4">
                <NeonButton color="error" onClick={() => setMode('menu')} className="w-1/3 text-sm">Back</NeonButton>
                <NeonButton color="success" onClick={handleCreateRoom} className="w-2/3">Create</NeonButton>
              </div>
            </motion.div>
          )}

          {mode === 'join' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
              <h2 className="text-xl text-center mb-2">JOIN A RACE</h2>
              <input 
                type="text" 
                placeholder="Enter your name" 
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={12}
                className="w-full text-center text-lg uppercase"
              />
              <input 
                type="text" 
                placeholder="ROOM CODE" 
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full text-center text-2xl uppercase font-bold tracking-widest text-primary"
              />
              <div className="flex gap-4 mt-4">
                <NeonButton color="error" onClick={() => setMode('menu')} className="w-1/3 text-sm">Back</NeonButton>
                <NeonButton color="success" onClick={handleJoinRoom} className="w-2/3">Join</NeonButton>
              </div>
            </motion.div>
          )}
        </GlassCard>
      </div>
      
      <div className="absolute bottom-4 right-4 z-10 text-xs text-white opacity-50">
        v1.0.0
      </div>
    </div>
  );
};
