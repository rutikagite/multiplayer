import * as React from 'react';
import { useEffect, useState } from 'react';
import { InputManager } from '../game/InputManager';

interface TouchControlsProps {
  inputManager: InputManager | null;
}

export const TouchControls: React.FC<TouchControlsProps> = ({ inputManager }) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Detect if device supports touch
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      setIsTouchDevice(true);
    }
  }, []);

  if (!isTouchDevice) return null;

  const handleTouch = (action: 'up' | 'down' | 'left' | 'right' | 'boost', state: boolean) => (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault(); // Prevent default browser behaviors like zooming/scrolling
    if (inputManager) {
      inputManager.setTouchInput(action, state);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-50 flex justify-between items-end p-4 md:p-8">
      {/* Steering Controls (Left Side) */}
      <div className="flex gap-4 pointer-events-auto opacity-70">
        <button 
          className="w-20 h-20 md:w-24 md:h-24 bg-black/50 border-2 border-primary rounded-full flex items-center justify-center text-primary text-3xl font-black active:bg-primary/30"
          style={{ boxShadow: '0 0 15px rgba(0, 212, 255, 0.5)' }}
          onTouchStart={handleTouch('left', true)}
          onTouchEnd={handleTouch('left', false)}
          onMouseDown={handleTouch('left', true)}
          onMouseUp={handleTouch('left', false)}
          onMouseLeave={handleTouch('left', false)}
        >
          &larr;
        </button>
        <button 
          className="w-20 h-20 md:w-24 md:h-24 bg-black/50 border-2 border-primary rounded-full flex items-center justify-center text-primary text-3xl font-black active:bg-primary/30"
          style={{ boxShadow: '0 0 15px rgba(0, 212, 255, 0.5)' }}
          onTouchStart={handleTouch('right', true)}
          onTouchEnd={handleTouch('right', false)}
          onMouseDown={handleTouch('right', true)}
          onMouseUp={handleTouch('right', false)}
          onMouseLeave={handleTouch('right', false)}
        >
          &rarr;
        </button>
      </div>

      {/* Action Controls (Right Side) */}
      <div className="flex gap-4 pointer-events-auto opacity-70 flex-col items-end">
        <button 
          className="w-16 h-16 md:w-20 md:h-20 bg-black/50 border-2 border-secondary rounded-full flex items-center justify-center text-secondary font-bold text-sm md:text-base active:bg-secondary/30 mb-2"
          style={{ boxShadow: '0 0 15px rgba(180, 0, 255, 0.5)' }}
          onTouchStart={handleTouch('boost', true)}
          onTouchEnd={handleTouch('boost', false)}
          onMouseDown={handleTouch('boost', true)}
          onMouseUp={handleTouch('boost', false)}
          onMouseLeave={handleTouch('boost', false)}
        >
          NITRO
        </button>
        <div className="flex gap-4">
          <button 
            className="w-16 h-16 md:w-20 md:h-20 bg-black/50 border-2 border-error rounded-full flex items-center justify-center text-error font-bold text-sm md:text-base active:bg-error/30"
            style={{ boxShadow: '0 0 15px rgba(255, 51, 102, 0.5)' }}
            onTouchStart={handleTouch('down', true)}
            onTouchEnd={handleTouch('down', false)}
            onMouseDown={handleTouch('down', true)}
            onMouseUp={handleTouch('down', false)}
            onMouseLeave={handleTouch('down', false)}
          >
            BRK
          </button>
          <button 
            className="w-24 h-24 md:w-28 md:h-28 bg-black/50 border-2 border-success rounded-full flex items-center justify-center text-success font-bold text-lg md:text-xl active:bg-success/30"
            style={{ boxShadow: '0 0 15px rgba(0, 255, 224, 0.5)' }}
            onTouchStart={handleTouch('up', true)}
            onTouchEnd={handleTouch('up', false)}
            onMouseDown={handleTouch('up', true)}
            onMouseUp={handleTouch('up', false)}
            onMouseLeave={handleTouch('up', false)}
          >
            GAS
          </button>
        </div>
      </div>
    </div>
  );
};
