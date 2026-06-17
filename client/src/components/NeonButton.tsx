import * as React from 'react';

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: 'primary' | 'secondary' | 'error' | 'success';
  glow?: boolean;
}

const colors: Record<string, string> = {
  primary: '#00d4ff',
  secondary: '#b400ff',
  error: '#ff3366',
  success: '#00ffe0'
};

export const NeonButton: React.FC<NeonButtonProps> = ({ 
  children, 
  color = 'primary', 
  glow = true,
  className = '',
  ...props 
}) => {
  const hexColor = colors[color];
  
  return (
    <button
      className={`relative overflow-hidden font-display uppercase tracking-widest font-bold py-3 px-8 rounded flex items-center justify-center transition-all duration-300 ${className} hover:scale-105 active:scale-95`}
      style={{
        backgroundColor: 'rgba(5, 10, 26, 0.8)',
        color: '#fff',
        border: `2px solid ${hexColor}`,
        boxShadow: glow ? `0 0 15px ${hexColor}80, inset 0 0 10px ${hexColor}40` : 'none',
        textShadow: `0 0 5px ${hexColor}`
      }}
      {...props}
    >
      <span className="relative z-10">{children}</span>
      
      {/* Hover background effect */}
      <div 
        className="absolute inset-0 opacity-0 hover:opacity-20 transition-opacity duration-300"
        style={{ backgroundColor: hexColor }}
      />
    </button>
  );
};
