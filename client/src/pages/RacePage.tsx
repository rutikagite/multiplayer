import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { GameEngine } from '../game/GameEngine';
import { Countdown } from '../components/Countdown';
import { TouchControls } from '../components/TouchControls';

export const RacePage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [inputManager, setInputManager] = useState<any>(null);
  const navigate = useNavigate();
  
  const { phase, _setPhase } = useGameStore();
  const [showCountdown, setShowCountdown] = useState(true);

  // Initialize Game Engine
  useEffect(() => {
    if (!canvasRef.current) return;

    if (!engineRef.current) {
      engineRef.current = new GameEngine(canvasRef.current);
      setInputManager(engineRef.current.getInputManager());
      engineRef.current.start(); // Start rendering immediately (countdown phase)
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
        engineRef.current = null;
      }
    };
  }, []);

  // Handle phase transitions
  useEffect(() => {
    if (phase === 'FINISHED') {
      navigate('/results');
    }
  }, [phase, navigate]);

  const handleCountdownComplete = () => {
    setShowCountdown(false);
    _setPhase('RACING');
  };

  const playBeep = (type: 'beep' | 'go') => {
    // Hacky way to access audio engine from component for countdown
    // In a real app we might export an audio manager singleton
    // For now we assume engineRef has it, but it's private.
    // We will just let GameEngine handle its own sounds, or use a separate quick context here.
    try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        
        if (type === 'beep') {
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
            osc.start();
            osc.stop(ctx.currentTime + 0.2);
        } else {
            osc.frequency.setValueAtTime(880, ctx.currentTime);
            gain.gain.setValueAtTime(0.5, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        }
        
        osc.connect(gain);
        gain.connect(ctx.destination);
    } catch(e) {
        console.warn('Audio play failed', e);
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-black">
      {showCountdown && phase === 'COUNTDOWN' && (
        <Countdown onComplete={handleCountdownComplete} playBeep={playBeep} />
      )}
      
      <canvas 
        ref={canvasRef} 
        className="w-full h-full block"
      />

      <TouchControls inputManager={inputManager} />
    </div>
  );
};
