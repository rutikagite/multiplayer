import { PlayerState, TrackDef, CarDef, Vector2D } from '../types/game';
import { ParticleSystem } from './ParticleSystem';
import { Minimap } from './Minimap';
import { HUD } from './HUD';
import { CarManager } from './CarManager';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particleSystem: ParticleSystem;
  private minimap: Minimap | null = null;
  private hud: HUD;
  private carManager: CarManager;
  private camera: Vector2D = { x: 0, y: 0 };
  private zoom = 0.8;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!; // Optimize for no transparency on base
    this.particleSystem = new ParticleSystem();
    this.hud = new HUD();
    this.carManager = new CarManager();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  public initTrack(track: TrackDef) {
    this.minimap = new Minimap(track);
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  public getParticleSystem() {
    return this.particleSystem;
  }

  public render(
    track: TrackDef,
    players: Record<string, PlayerState>,
    myId: string,
    fps: number
  ) {
    const me = players[myId];
    if (!me) return;

    // 1. Update Camera
    // Smooth follow camera, slight look-ahead based on velocity
    const targetX = me.position.x + me.velocity.x * 0.2;
    const targetY = me.position.y + me.velocity.y * 0.2;
    this.camera.x += (targetX - this.camera.x) * 0.1;
    this.camera.y += (targetY - this.camera.y) * 0.1;

    // Dynamic zoom based on speed
    const speedRatio = Math.abs(me.speed) / 1000;
    const targetZoom = 1.0 - (speedRatio * 0.3); // Zoom out when fast
    this.zoom += (targetZoom - this.zoom) * 0.05;

    // 2. Clear Screen / Draw Background Grid
    this.drawBackground(track.bgColors);

    // 3. Setup Camera Transform
    this.ctx.save();
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.scale(this.zoom, this.zoom);
    this.ctx.translate(-this.camera.x, -this.camera.y);

    // 4. Draw World Elements
    this.drawTrack(track);
    
    // Draw Ghost Trails / Particles behind cars
    this.particleSystem.render(this.ctx);

    // Draw Cars
    const playerArray = Object.values(players);
    // Sort by Y for simple pseudo-3D depth
    playerArray.sort((a, b) => a.position.y - b.position.y);
    
    for (const p of playerArray) {
      const car = this.carManager.getCarDef(p.carId);
      this.drawCar(p, car, p.id === myId);
    }

    this.ctx.restore();

    // 5. Screen Space Elements (UI)
    if (this.minimap) {
      this.minimap.render(this.ctx, players, this.carManager.getAllCars().reduce((acc, c) => ({...acc, [c.id]: c}), {}), myId, this.canvas.width, this.canvas.height);
    }
    this.hud.render(this.ctx, me, track, players, this.canvas.width, this.canvas.height, fps);
  }

  private drawBackground(colors: [string, string]) {
    // Deep sci-fi gradient
    const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Neon Grid moving with camera (parallax)
    this.ctx.strokeStyle = 'rgba(0, 212, 255, 0.05)';
    this.ctx.lineWidth = 1;
    const gridSize = 100 * this.zoom;
    const offsetX = (this.camera.x * this.zoom) % gridSize;
    const offsetY = (this.camera.y * this.zoom) % gridSize;

    this.ctx.beginPath();
    for (let x = -offsetX; x < this.canvas.width; x += gridSize) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
    }
    for (let y = -offsetY; y < this.canvas.height; y += gridSize) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
    }
    this.ctx.stroke();
  }

  private drawTrack(track: TrackDef) {
    // Main track path with neon glow
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    // Outer glow
    this.ctx.beginPath();
    for (let i = 0; i < track.path.length; i++) {
      if (i === 0) this.ctx.moveTo(track.path[i].x, track.path[i].y);
      else this.ctx.lineTo(track.path[i].x, track.path[i].y);
    }
    this.ctx.lineWidth = 220;
    this.ctx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
    this.ctx.shadowBlur = 50;
    this.ctx.shadowColor = '#00d4ff';
    this.ctx.stroke();

    // Inner track surface
    this.ctx.lineWidth = 200;
    this.ctx.strokeStyle = '#050a10';
    this.ctx.shadowBlur = 0;
    this.ctx.stroke();

    // Neon edge lines
    this.ctx.lineWidth = 4;
    this.ctx.strokeStyle = '#b400ff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#b400ff';
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Start/Finish Line
    this.ctx.beginPath();
    this.ctx.moveTo(track.startLine.p1.x, track.startLine.p1.y);
    this.ctx.lineTo(track.startLine.p2.x, track.startLine.p2.y);
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 10;
    this.ctx.setLineDash([20, 20]); // Checkerboard effect
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  private drawCar(player: PlayerState, car: CarDef, isMe: boolean) {
    this.ctx.save();
    this.ctx.translate(player.position.x, player.position.y);
    this.ctx.rotate(player.angle);

    const w = 40;
    const h = 20;

    // Drop shadow
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = car.glowColor;

    // Car Body
    this.ctx.fillStyle = car.color;
    this.ctx.beginPath();
    this.ctx.roundRect(-w/2, -h/2, w, h, 5);
    this.ctx.fill();

    // Car accents (Neon strips)
    this.ctx.strokeStyle = car.glowColor;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Windshield
    this.ctx.fillStyle = '#050a1a';
    this.ctx.fillRect(0, -h/2 + 2, 8, h - 4);

    // Headlights (if moving forward)
    if (player.speed > 10) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.beginPath();
      this.ctx.arc(w/2, -h/2 + 4, 3, 0, Math.PI*2);
      this.ctx.arc(w/2, h/2 - 4, 3, 0, Math.PI*2);
      this.ctx.fill();
    }

    this.ctx.restore();

    // Draw Nameplate if not me
    if (!isMe) {
      this.ctx.save();
      this.ctx.translate(player.position.x, player.position.y - 40);
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '12px Inter';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(player.name, 0, 0);
      this.ctx.restore();
    }
  }
}
