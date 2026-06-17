import { useGameStore } from '../store/gameStore';
import { TrackManager } from './TrackManager';
import { CarManager } from './CarManager';
import { PhysicsEngine } from './PhysicsEngine';
import { InputManager } from './InputManager';
import { AudioEngine } from './AudioEngine';
import { Renderer } from './Renderer';

export class GameEngine {
  private renderer: Renderer;
  private input: InputManager;
  private audio: AudioEngine;
  private trackManager: TrackManager;
  private carManager: CarManager;
  private physics: PhysicsEngine | null = null;
  
  private isRunning = false;
  private lastTime = 0;
  private fps = 60;
  private syncTimer = 0;
  private animationFrameId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas);
    this.input = new InputManager();
    this.audio = new AudioEngine();
    this.trackManager = new TrackManager();
    this.carManager = new CarManager();
  }

  public getInputManager(): InputManager {
    return this.input;
  }

  public async start() {
    console.log('Starting Game Engine');
    this.audio.init();
    
    const store = useGameStore.getState();
    const track = this.trackManager.getTrack(store.trackId);
    
    this.physics = new PhysicsEngine(track);
    this.renderer.initTrack(track);

    // Initial positioning for all players
    const players = { ...store.players };
    let i = 0;
    for (const id in players) {
      players[id].position = {
        x: track.startLine.p1.x + (i % 2) * 50,
        y: track.startLine.p1.y + i * 50
      };
      players[id].angle = track.startLine.angle;
      useGameStore.getState()._updatePlayer(id, players[id]);
      i++;
    }

    this.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  public stop() {
    console.log('Stopping Game Engine');
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.input.destroy();
    this.audio.stopAll();
  }

  private gameLoop = (timestamp: number) => {
    if (!this.isRunning) return;

    // Delta time in seconds
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    
    // Cap dt to prevent physics explosions on lag spikes
    if (dt > 0.1) dt = 0.1;
    
    // Calculate FPS
    this.fps = (this.fps * 0.9) + (1 / dt * 0.1);

    this.update(dt);
    this.render();

    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  private update(dt: number) {
    const store = useGameStore.getState();
    const { phase, myId, peerManager } = store;
    const players = { ...store.players };
    const me = players[myId];

    if (!me || !this.physics) return;

    // 1. Process Network Interpolation for remote peers
    if (peerManager) {
      peerManager.getGameSync().updateInterpolatedStates(performance.now());
    }

    // 2. Process Local Physics if racing
    if (phase === 'RACING' && me.finishTime === null) {
      const inputs = {
        accel: this.input.isAccelerating(),
        brake: this.input.isBraking(),
        left: this.input.isTurningLeft(),
        right: this.input.isTurningRight(),
        boost: this.input.isBoosting()
      };

      const myCar = this.carManager.getCarDef(me.carId);
      this.physics.updatePlayer(me, myCar, dt, inputs);

      // Check if finished this frame
      if (me.finishTime !== null && peerManager) {
        peerManager.broadcast({
          t: 'EVENT',
          d: { type: 'FINISHED_RACE', playerId: myId, time: me.finishTime, laps: me.lap }
        });
        this.checkAllFinished();
      }
    } else {
      // Apply friction only if not racing
      me.speed *= 0.95;
      me.position.x += me.velocity.x * dt;
      me.position.y += me.velocity.y * dt;
    }

    // Check collisions locally (authoritative for self)
    this.physics.handleCarCollisions(players);

    // 3. Update Audio & Particles
    const myCar = this.carManager.getCarDef(me.carId);
    this.audio.updateEngine(me.speed, myCar.stats.topSpeed, this.input.isAccelerating());
    this.audio.updateDrift(me.isDrifting);
    
    if (me.isBoosting && phase === 'RACING') {
      const backX = me.position.x - Math.cos(me.angle) * 20;
      const backY = me.position.y - Math.sin(me.angle) * 20;
      this.renderer.getParticleSystem().emitFlame({ x: backX, y: backY }, me.angle + Math.PI);
    }
    
    if (me.isDrifting && Math.abs(me.speed) > 50) {
      const tireL = { 
        x: me.position.x - Math.cos(me.angle)*10 + Math.sin(me.angle)*10, 
        y: me.position.y - Math.sin(me.angle)*10 - Math.cos(me.angle)*10 
      };
      this.renderer.getParticleSystem().emitSparks(tireL, me.velocity);
      this.renderer.getParticleSystem().emitSmoke(tireL);
    }

    this.renderer.getParticleSystem().update(dt);

    // 4. Network Sync (Send updates 20 times per second)
    this.syncTimer += dt;
    if (this.syncTimer > 0.05 && peerManager) {
      this.syncTimer = 0;
      peerManager.broadcast({
        t: 'SYNC',
        d: {
          id: myId,
          p: [Math.round(me.position.x), Math.round(me.position.y)],
          v: [Math.round(me.velocity.x), Math.round(me.velocity.y)],
          a: Number(me.angle.toFixed(3)),
          s: Math.round(me.speed),
          b: me.isBoosting,
          d: me.isDrifting,
          t: performance.now()
        }
      });
    }

    // Save local state
    store._updatePlayer(myId, me);
  }

  private checkAllFinished() {
    const store = useGameStore.getState();
    const allFinished = Object.values(store.players).every(p => p.finishTime !== null);
    if (allFinished) {
      setTimeout(() => {
        store._setPhase('FINISHED');
      }, 2000);
    }
  }

  private render() {
    const store = useGameStore.getState();
    const track = this.trackManager.getTrack(store.trackId);
    this.renderer.render(track, store.players, store.myId, this.fps);
  }
}
