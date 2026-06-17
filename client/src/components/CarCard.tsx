import * as React from 'react';
import { motion } from 'framer-motion';
import { CarDef } from '../types/game';

interface CarCardProps {
  car: CarDef;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const CarCard: React.FC<CarCardProps> = ({ car, isSelected, onSelect }) => {
  const statPercentage = (val: number, max: number) => `${Math.min(100, (val / max) * 100)}%`;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(car.id)}
      className={`relative cursor-pointer overflow-hidden rounded-xl p-4 transition-all duration-300 ${
        isSelected ? 'bg-opacity-80' : 'bg-opacity-40'
      }`}
      style={{
        backgroundColor: 'rgba(5, 10, 26, 0.6)',
        border: `1px solid ${isSelected ? car.glowColor : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: isSelected ? `0 0 20px ${car.glowColor}80` : 'none'
      }}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-display font-bold text-xl" style={{ color: isSelected ? car.glowColor : '#fff' }}>
          {car.name}
        </h3>
        
        {/* Car visual representation */}
        <div 
          className="w-16 h-8 rounded relative"
          style={{ 
            backgroundColor: car.color,
            boxShadow: `0 0 10px ${car.glowColor}`,
            border: `1px solid ${car.glowColor}`
          }}
        >
          {/* Windshield */}
          <div className="absolute top-1 left-2 w-3 h-6 bg-black rounded-sm"></div>
        </div>
      </div>

      <div className="space-y-3">
        <StatBar label="ACCEL" value={statPercentage(car.stats.acceleration, 1000)} color={car.glowColor} />
        <StatBar label="SPEED" value={statPercentage(car.stats.topSpeed, 700)} color={car.glowColor} />
        <StatBar label="HANDLING" value={statPercentage(car.stats.handling, 4)} color={car.glowColor} />
      </div>
    </motion.div>
  );
};

const StatBar: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div>
    <div className="flex justify-between text-xs mb-1 text-gray-400">
      <span>{label}</span>
    </div>
    <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: value }}
        className="h-full rounded-full"
        style={{ backgroundColor: color, boxShadow: `0 0 5px ${color}` }}
      />
    </div>
  </div>
);
