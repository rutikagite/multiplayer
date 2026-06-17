import { P2PMessage, SyncData } from '../types/network';
import { useGameStore } from '../store/gameStore';
import { PlayerState } from '../types/game';

// Buffer for interpolation
interface StateBuffer {
  timestamp: number;
  state: SyncData;
}

const BUFFER_SIZE = 10;
const INTERPOLATION_DELAY = 100; // ms

export class GameSync {
  private peerBuffers: Map<string, StateBuffer[]> = new Map();
  private lastUpdateTimes: Map<string, number> = new Map();

  public handleMessage(peerId: string, msg: P2PMessage) {
    if (msg.t === 'SYNC') {
      this.handleSync(peerId, msg.d as SyncData);
    } else if (msg.t === 'EVENT') {
      this.handleEvent(peerId, msg.d);
    }
  }

  private handleSync(peerId: string, data: SyncData) {
    // Add to interpolation buffer
    let buffer = this.peerBuffers.get(peerId);
    if (!buffer) {
      buffer = [];
      this.peerBuffers.set(peerId, buffer);
    }

    // Ensure strictly increasing timestamps in buffer
    if (buffer.length === 0 || data.t > buffer[buffer.length - 1].timestamp) {
      buffer.push({ timestamp: data.t, state: data });
      if (buffer.length > BUFFER_SIZE) {
        buffer.shift();
      }
    }
  }

  private handleEvent(peerId: string, data: any) {
    const store = useGameStore.getState();
    switch (data.type) {
      case 'CAR_SELECTED':
        store._updatePlayer(peerId, { carId: data.carId });
        break;
      case 'FINISHED_RACE':
        store._updatePlayer(peerId, { 
          finishTime: data.time,
          lap: data.laps // Ensure lap count is maxed
        });
        break;
    }
  }

  public updateInterpolatedStates(currentTime: number) {
    const store = useGameStore.getState();
    const renderTime = currentTime - INTERPOLATION_DELAY;

    this.peerBuffers.forEach((buffer, peerId) => {
      if (buffer.length < 2) return;

      // Find the two states bounding the renderTime
      let i = buffer.length - 1;
      while (i >= 0 && buffer[i].timestamp > renderTime) {
        i--;
      }

      if (i >= 0 && i < buffer.length - 1) {
        const p0 = buffer[i];
        const p1 = buffer[i + 1];

        // Extrapolate if renderTime is past the newest packet (happens during packet loss)
        if (p0 === p1) {
          // fallback to latest
          this.applyState(peerId, p1.state);
          return;
        }

        const t = (renderTime - p0.timestamp) / (p1.timestamp - p0.timestamp);
        
        // Linear Interpolation
        const interpState: Partial<PlayerState> = {
          position: {
            x: p0.state.p[0] + (p1.state.p[0] - p0.state.p[0]) * t,
            y: p0.state.p[1] + (p1.state.p[1] - p0.state.p[1]) * t,
          },
          velocity: {
            x: p0.state.v[0] + (p1.state.v[0] - p0.state.v[0]) * t,
            y: p0.state.v[1] + (p1.state.v[1] - p0.state.v[1]) * t,
          },
          // Angle interpolation needs to handle wrap-around (-PI to PI)
          angle: this.lerpAngle(p0.state.a, p1.state.a, t),
          speed: p0.state.s + (p1.state.s - p0.state.s) * t,
          isBoosting: p1.state.b, // Boolean states snap to latest
          isDrifting: p1.state.d
        };

        store._updatePlayer(peerId, interpState);
      } else if (i === buffer.length - 1) {
        // Render time is newer than our newest packet, extrapolate or snap to newest
        this.applyState(peerId, buffer[buffer.length - 1].state);
      }
    });
  }

  private lerpAngle(a: number, b: number, t: number): number {
    let diff = b - a;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    return a + diff * t;
  }

  private applyState(peerId: string, state: SyncData) {
    const store = useGameStore.getState();
    store._updatePlayer(peerId, {
      position: { x: state.p[0], y: state.p[1] },
      velocity: { x: state.v[0], y: state.v[1] },
      angle: state.a,
      speed: state.s,
      isBoosting: state.b,
      isDrifting: state.d
    });
  }

  public removePeer(peerId: string) {
    this.peerBuffers.delete(peerId);
    this.lastUpdateTimes.delete(peerId);
  }
}
