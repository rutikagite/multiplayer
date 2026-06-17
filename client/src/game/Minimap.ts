import { PlayerState, TrackDef, CarDef } from '../types/game';

export class Minimap {
  private track: TrackDef;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private size: number = 200;

  constructor(track: TrackDef) {
    this.track = track;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.size;
    this.canvas.height = this.size;
    this.ctx = this.canvas.getContext('2d')!;
    this.preRenderTrack();
  }

  private preRenderTrack() {
    this.ctx.clearRect(0, 0, this.size, this.size);
    
    // Background
    this.ctx.fillStyle = 'rgba(5, 10, 26, 0.8)';
    this.ctx.beginPath();
    this.ctx.arc(this.size/2, this.size/2, this.size/2, 0, Math.PI * 2);
    this.ctx.fill();

    const scaleX = this.size / this.track.width;
    const scaleY = this.size / this.track.height;

    // Draw Track Path
    this.ctx.beginPath();
    for (let i = 0; i < this.track.path.length; i++) {
      const p = this.track.path[i];
      const x = p.x * scaleX;
      const y = p.y * scaleY;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    
    this.ctx.lineWidth = 10;
    this.ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.stroke();

    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = '#00d4ff';
    this.ctx.stroke();
  }

  public render(
    mainCtx: CanvasRenderingContext2D, 
    players: Record<string, PlayerState>, 
    cars: Record<string, CarDef>,
    myId: string,
    viewportW: number,
    viewportH: number
  ) {
    // Scale minimap for mobile
    const scale = Math.min(1, viewportW / 800);
    const currentSize = this.size * scale;
    
    // Draw at bottom right, adjusting for touch controls if on mobile
    const isMobile = viewportW < 768;
    const paddingX = isMobile ? 20 : 20;
    const paddingY = isMobile ? 140 : 20; // Raise above touch controls
    
    const x = viewportW - currentSize - paddingX;
    const y = viewportH - currentSize - paddingY;

    // Draw pre-rendered track scaled
    mainCtx.drawImage(this.canvas, x, y, currentSize, currentSize);

    const scaleX = currentSize / this.track.width;
    const scaleY = currentSize / this.track.height;

    // Draw Players
    Object.values(players).forEach(p => {
      const px = x + p.position.x * scaleX;
      const py = y + p.position.y * scaleY;
      const car = cars[p.carId];
      const isMe = p.id === myId;

      mainCtx.beginPath();
      mainCtx.arc(px, py, (isMe ? 4 : 3) * scale, 0, Math.PI * 2);
      mainCtx.fillStyle = isMe ? '#fff' : (car ? car.glowColor : '#888');
      
      if (isMe) {
        mainCtx.shadowBlur = 10 * scale;
        mainCtx.shadowColor = '#fff';
      }
      
      mainCtx.fill();
      mainCtx.shadowBlur = 0;
    });

    // Glass border
    mainCtx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
    mainCtx.lineWidth = 2 * scale;
    mainCtx.beginPath();
    mainCtx.arc(x + currentSize/2, y + currentSize/2, currentSize/2, 0, Math.PI * 2);
    mainCtx.stroke();
  }
}
