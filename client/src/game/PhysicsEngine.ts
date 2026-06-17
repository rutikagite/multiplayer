import { PlayerState, CarDef, TrackDef, Vector2D } from '../types/game';

const MAX_SPEED_CAP = 1200;
const FRICTION = 0.98;
const OFF_TRACK_FRICTION = 0.90;
const WALL_BOUNCE = 0.5;
const ROTATION_SPEED = Math.PI; // radians per second
const DRIFT_FACTOR = 0.95; // How much sideways velocity is preserved
const NITRO_MULTIPLIER = 1.5;

export class PhysicsEngine {
  private track: TrackDef;

  constructor(track: TrackDef) {
    this.track = track;
  }

  public updatePlayer(
    player: PlayerState, 
    car: CarDef, 
    dt: number, 
    inputs: { accel: boolean; brake: boolean; left: boolean; right: boolean; boost: boolean }
  ) {
    // 1. Calculate Acceleration & Top Speed
    let currentTopSpeed = car.stats.topSpeed;
    let accelForce = car.stats.acceleration;

    if (inputs.boost && player.speed > 50) { // Can only boost if already moving
      player.isBoosting = true;
      currentTopSpeed *= NITRO_MULTIPLIER;
      accelForce = car.stats.boostPower;
    } else {
      player.isBoosting = false;
    }

    const isOnTrack = this.isPointOnTrack(player.position);
    if (!isOnTrack) {
      currentTopSpeed *= 0.5; // Half speed off-track
      accelForce *= 0.5;
    }

    // Apply acceleration/braking
    if (inputs.accel) {
      player.speed += accelForce * dt;
    } else if (inputs.brake) {
      player.speed -= accelForce * 1.5 * dt; // Brakes are stronger
    }

    // Apply friction/drag
    player.speed *= isOnTrack ? FRICTION : OFF_TRACK_FRICTION;

    // Cap speed
    player.speed = Math.max(-currentTopSpeed * 0.3, Math.min(player.speed, currentTopSpeed));
    if (Math.abs(player.speed) < 5 && !inputs.accel && !inputs.brake) player.speed = 0;

    // 2. Handle Rotation
    player.isDrifting = false;
    if (Math.abs(player.speed) > 20) {
      const speedRatio = Math.abs(player.speed) / MAX_SPEED_CAP;
      // Turning is sharper at mid speeds, less sharp at max speed
      const turnMultiplier = Math.max(0.3, 1 - (speedRatio * 0.5)) * car.stats.handling;
      
      let rotSpeed = ROTATION_SPEED * turnMultiplier * dt;
      if (player.speed < 0) rotSpeed *= -1; // Reverse steering

      if (inputs.left) {
        player.angle -= rotSpeed;
      }
      if (inputs.right) {
        player.angle += rotSpeed;
      }

      // Drifting logic: if turning sharply at high speed
      if ((inputs.left || inputs.right) && player.speed > car.stats.topSpeed * 0.7) {
        player.isDrifting = true;
      }
    }

    // 3. Calculate Velocity Vector
    const heading = {
      x: Math.cos(player.angle),
      y: Math.sin(player.angle)
    };

    const targetVelocity = {
      x: heading.x * player.speed,
      y: heading.y * player.speed
    };

    // Apply drift (slip angle)
    if (player.isDrifting) {
      player.velocity.x = player.velocity.x * DRIFT_FACTOR + targetVelocity.x * (1 - DRIFT_FACTOR);
      player.velocity.y = player.velocity.y * DRIFT_FACTOR + targetVelocity.y * (1 - DRIFT_FACTOR);
    } else {
      // Snappy arcade handling
      player.velocity = targetVelocity;
    }

    // 4. Update Position
    const newPos = {
      x: player.position.x + player.velocity.x * dt,
      y: player.position.y + player.velocity.y * dt
    };

    // Simple bounds checking (walls)
    if (newPos.x < 0 || newPos.x > this.track.width) {
      player.velocity.x *= -WALL_BOUNCE;
      player.speed *= WALL_BOUNCE;
      newPos.x = player.position.x; // Revert
    }
    if (newPos.y < 0 || newPos.y > this.track.height) {
      player.velocity.y *= -WALL_BOUNCE;
      player.speed *= WALL_BOUNCE;
      newPos.y = player.position.y; // Revert
    }

    player.position = newPos;

    // 5. Checkpoints & Laps
    this.checkProgress(player);
  }

  // Very basic track detection using distance to nearest spline segment
  private isPointOnTrack(p: Vector2D): boolean {
    const trackWidth = 200; // Track radius
    for (let i = 0; i < this.track.path.length - 1; i++) {
      const dist = this.distanceToLineSegment(p, this.track.path[i], this.track.path[i + 1]);
      if (dist < trackWidth) return true;
    }
    return false;
  }

  private distanceToLineSegment(p: Vector2D, v: Vector2D, w: Vector2D): number {
    const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    const proj = { x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y) };
    return Math.hypot(p.x - proj.x, p.y - proj.y);
  }

  private checkProgress(player: PlayerState) {
    if (player.finishTime !== null) return; // Already finished

    const nextCheckIndex = (player.currentCheckpoint + 1) % this.track.checkpoints.length;
    const nextCheck = this.track.checkpoints[nextCheckIndex];
    
    const dist = Math.hypot(player.position.x - nextCheck.position.x, player.position.y - nextCheck.position.y);
    
    if (dist < nextCheck.radius) {
      player.currentCheckpoint = nextCheckIndex;
      
      // Lap completion (hit checkpoint 0 after the last checkpoint)
      if (nextCheckIndex === 0) {
        player.lap++;
        if (player.lap > this.track.laps) {
          player.finishTime = Date.now();
          player.lap = this.track.laps; // Cap it
        }
      }
    }
  }

  public handleCarCollisions(players: Record<string, PlayerState>) {
    const playerArray = Object.values(players);
    const CAR_RADIUS = 30;

    for (let i = 0; i < playerArray.length; i++) {
      for (let j = i + 1; j < playerArray.length; j++) {
        const p1 = playerArray[i];
        const p2 = playerArray[j];

        const dx = p2.position.x - p1.position.x;
        const dy = p2.position.y - p1.position.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < CAR_RADIUS * 2 && dist > 0) {
          // Simple elastic collision
          const overlap = CAR_RADIUS * 2 - dist;
          const nx = dx / dist;
          const ny = dy / dist;

          // Push them apart
          p1.position.x -= nx * overlap * 0.5;
          p1.position.y -= ny * overlap * 0.5;
          p2.position.x += nx * overlap * 0.5;
          p2.position.y += ny * overlap * 0.5;

          // Swap speeds (simplified momentum)
          const tempSpeed = p1.speed;
          p1.speed = p2.speed * 0.8;
          p2.speed = tempSpeed * 0.8;
        }
      }
    }
  }
}
