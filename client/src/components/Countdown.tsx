import * as React from 'react';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CountdownProps {
  onComplete: () => void;
  playBeep: (type: 'beep' | 'go') => void;
}

export const Countdown: React.FC<CountdownProps> = ({ onComplete, playBeep }) => {
  const [count, setCount] = useState<number | 'GO'>(3);

  useEffect(() => {
    if (count === 'GO') {
      playBeep('go');
      const timer = setTimeout(() => onComplete(), 1000);
      return () => clearTimeout(timer);
    } else if (typeof count === 'number' && count > 0) {
      playBeep('beep');
      const timer = setTimeout(() => setCount(count - 1 === 0 ? 'GO' : count - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [count, onComplete, playBeep]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 2, filter: 'blur(10px)' }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="font-display font-black text-9xl italic"
          style={{
            color: count === 'GO' ? '#00ffe0' : '#ff00c8',
            textShadow: `0 0 40px ${count === 'GO' ? '#00ffe0' : '#ff00c8'}, 4px 4px 0 #000`,
            WebkitTextStroke: '2px #fff'
          }}
        >
          {count}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
