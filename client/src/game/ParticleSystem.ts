import { Vector2D } from '../types/game';

interface Particle {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  type: 'smoke' | 'spark' | 'flame';
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private particleCounter = 0;

  public update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      p.position.x += p.velocity.x * dt;
      p.position.y += p.velocity.y * dt;

      // Type specific behavior
      if (p.type === 'smoke') {
        p.size += dt * 5; // Smoke expands
      } else if (p.type === 'flame') {
        p.size = Math.max(0, p.size - dt * 10); // Flame shrinks
      }
    }
  }

  public emitSmoke(pos: Vector2D, amount: number = 1) {
    for (let i = 0; i < amount; i++) {
      this.particles.push({
        id: this.particleCounter++,
        position: { x: pos.x + (Math.random() * 10 - 5), y: pos.y + (Math.random() * 10 - 5) },
        velocity: { x: Math.random() * 20 - 10, y: Math.random() * 20 - 10 },
        color: `rgba(200, 200, 200, ${Math.random() * 0.5 + 0.1})`,
        size: Math.random() * 5 + 5,
        life: 0.5 + Math.random() * 0.5,
        maxLife: 1,
        type: 'smoke'
      });
    }
  }

  public emitSparks(pos: Vector2D, baseVel: Vector2D, amount: number = 3) {
    for (let i = 0; i < amount; i++) {
      this.particles.push({
        id: this.particleCounter++,
        position: { x: pos.x, y: pos.y },
        velocity: { 
          x: baseVel.x * 0.5 + (Math.random() * 100 - 50), 
          y: baseVel.y * 0.5 + (Math.random() * 100 - 50) 
        },
        color: '#ffaa00',
        size: Math.random() * 3 + 1,
        life: 0.2 + Math.random() * 0.3,
        maxLife: 0.5,
        type: 'spark'
      });
    }
  }

  public emitFlame(pos: Vector2D, angle: number, amount: number = 2) {
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    
    for (let i = 0; i < amount; i++) {
      this.particles.push({
        id: this.particleCounter++,
        position: { x: pos.x, y: pos.y },
        velocity: { 
          x: dirX * 150 + (Math.random() * 40 - 20), 
          y: dirY * 150 + (Math.random() * 40 - 20) 
        },
        color: '#00d4ff', // Electric blue nitro flame
        size: Math.random() * 8 + 4,
        life: 0.1 + Math.random() * 0.2,
        maxLife: 0.3,
        type: 'flame'
      });
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    // Enable additive blending for glowing particles
    ctx.globalCompositeOperation = 'lighter';

    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      
      ctx.beginPath();
      ctx.arc(p.position.x, p.position.y, p.size, 0, Math.PI * 2);
      
      if (p.type === 'smoke') {
        // Switch back to source-over for smoke so it doesn't glow like fire
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = p.color.replace(/[\d.]+\)$/g, `${alpha * 0.5})`);
      } else if (p.type === 'flame') {
        ctx.fillStyle = `rgba(0, 212, 255, ${alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00d4ff';
      } else if (p.type === 'spark') {
        ctx.fillStyle = `rgba(255, 170, 0, ${alpha})`;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#ffaa00';
      }

      ctx.fill();
      ctx.shadowBlur = 0; // Reset
    }

    // Reset blending
    ctx.globalCompositeOperation = 'source-over';
  }
}
