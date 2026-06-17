import { PlayerState, TrackDef } from '../types/game';

export class HUD {
  public render(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    track: TrackDef,
    players: Record<string, PlayerState>,
    viewportW: number,
    viewportH: number,
    fps: number
  ) {
    this.drawSpeedometer(ctx, player.speed, viewportW, viewportH);
    this.drawLapCounter(ctx, player.lap, track.laps, viewportW);
    this.drawPosition(ctx, player, players, viewportW);
    this.drawFPS(ctx, fps);
  }

  private drawSpeedometer(ctx: CanvasRenderingContext2D, speed: number, w: number, h: number) {
    const displaySpeed = Math.max(0, Math.floor(Math.abs(speed)));
    
    // Scale font size based on screen width (mobile vs desktop)
    const baseScale = Math.min(1, w / 800);
    const mainFont = Math.floor(48 * baseScale);
    const subFont = Math.floor(20 * baseScale);
    
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${mainFont}px Orbitron`;
    ctx.textAlign = 'right';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00d4ff';
    
    ctx.fillText(`${displaySpeed}`, w - (40 * baseScale), h - (80 * baseScale));
    
    ctx.font = `${subFont}px Orbitron`;
    ctx.fillStyle = '#00d4ff';
    ctx.fillText('KM/H', w - (40 * baseScale), h - (50 * baseScale));
    
    ctx.shadowBlur = 0; // reset
  }

  private drawLapCounter(ctx: CanvasRenderingContext2D, currentLap: number, totalLaps: number, w: number) {
    const baseScale = Math.min(1, w / 800);
    const font = Math.floor(36 * baseScale);
    
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${font}px Orbitron`;
    ctx.textAlign = 'left';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#b400ff';
    
    const lapDisplay = Math.min(currentLap, totalLaps);
    ctx.fillText(`LAP ${lapDisplay}/${totalLaps}`, 40 * baseScale, 60 * baseScale);
    
    ctx.shadowBlur = 0;
  }

  private drawPosition(ctx: CanvasRenderingContext2D, me: PlayerState, allPlayers: Record<string, PlayerState>, w: number) {
    const baseScale = Math.min(1, w / 800);
    const mainFont = Math.floor(48 * baseScale);
    const subFont = Math.floor(24 * baseScale);
    
    const sorted = Object.values(allPlayers).sort((a, b) => {
      if (a.lap !== b.lap) return b.lap - a.lap;
      if (a.currentCheckpoint !== b.currentCheckpoint) return b.currentCheckpoint - a.currentCheckpoint;
      return 0;
    });

    const myIndex = sorted.findIndex(p => p.id === me.id);
    const position = myIndex + 1;
    
    let suffix = 'th';
    if (position === 1) suffix = 'st';
    else if (position === 2) suffix = 'nd';
    else if (position === 3) suffix = 'rd';

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${mainFont}px Orbitron`;
    ctx.textAlign = 'right';
    ctx.shadowBlur = 10;
    ctx.shadowColor = position === 1 ? '#ffcc00' : '#00ffe0';
    
    ctx.fillText(`${position}`, 120 * baseScale, 120 * baseScale);
    
    ctx.font = `${subFont}px Orbitron`;
    ctx.fillText(suffix, 160 * baseScale, 95 * baseScale);
    ctx.textAlign = 'left';
    ctx.fillText('POS', 40 * baseScale, 120 * baseScale);

    ctx.shadowBlur = 0;
  }

  private drawFPS(ctx: CanvasRenderingContext2D, fps: number) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '12px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(fps)} FPS`, window.innerWidth - 10, 20);
  }
}
