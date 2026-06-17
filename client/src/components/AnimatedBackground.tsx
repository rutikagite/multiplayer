import * as React from 'react';
import { useEffect, useRef } from 'react';

export const AnimatedBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Array<{x: number, y: number, speed: number, size: number, color: string}> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const colors = ['#00d4ff', '#b400ff', '#00ffe0'];
      for (let i = 0; i < 100; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: Math.random() * 5 + 1,
          size: Math.random() * 2 + 0.5,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    const render = () => {
      ctx.fillStyle = 'rgba(5, 10, 26, 0.2)'; // trail effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Move right (like racing)
        p.x += p.speed;
        
        // Wrap around
        if (p.x > canvas.width) {
          p.x = 0;
          p.y = Math.random() * canvas.height;
        }
      });

      // Draw perspective grid at bottom
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
      ctx.lineWidth = 1;
      
      const time = Date.now() * 0.001;
      const offset = (time * 100) % 50;
      
      ctx.beginPath();
      // Horizontal lines moving forward
      for (let i = 0; i < 20; i++) {
        const y = canvas.height - (i * i * 1.5) + offset;
        if (y > canvas.height / 2) {
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
        }
      }
      
      // Perspective vertical lines
      const vanishingPoint = { x: canvas.width / 2, y: canvas.height / 2 };
      for (let x = -canvas.width; x < canvas.width * 2; x += 100) {
        ctx.moveTo(vanishingPoint.x, vanishingPoint.y);
        ctx.lineTo(x, canvas.height);
      }
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    resize();
    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 z-0 pointer-events-none"
      style={{ background: 'linear-gradient(to bottom, #050a1a, #0a051a)' }}
    />
  );
};
