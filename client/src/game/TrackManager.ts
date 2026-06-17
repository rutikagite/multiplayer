import { TrackDef, Vector2D } from '../types/game';

// Helper to generate a track path from some key points using Catmull-Rom splines
function generateSpline(points: Vector2D[], segments: number): Vector2D[] {
  const result: Vector2D[] = [];
  const p = [...points];
  
  // Wrap around for closed loop
  p.unshift(points[points.length - 1]);
  p.push(points[0]);
  p.push(points[1]);

  for (let i = 1; i < p.length - 2; i++) {
    for (let t = 0; t < segments; t++) {
      const s = t / segments;
      const s2 = s * s;
      const s3 = s2 * s;

      const x = 0.5 * (
        (2 * p[i].x) +
        (-p[i - 1].x + p[i + 1].x) * s +
        (2 * p[i - 1].x - 5 * p[i].x + 4 * p[i + 1].x - p[i + 2].x) * s2 +
        (-p[i - 1].x + 3 * p[i].x - 3 * p[i + 1].x + p[i + 2].x) * s3
      );

      const y = 0.5 * (
        (2 * p[i].y) +
        (-p[i - 1].y + p[i + 1].y) * s +
        (2 * p[i - 1].y - 5 * p[i].y + 4 * p[i + 1].y - p[i + 2].y) * s2 +
        (-p[i - 1].y + 3 * p[i].y - 3 * p[i + 1].y + p[i + 2].y) * s3
      );

      result.push({ x, y });
    }
  }
  return result;
}

// Generate checkpoints along the spline
function generateCheckpoints(spline: Vector2D[], count: number, radius: number) {
  const checkpoints = [];
  const step = Math.floor(spline.length / count);
  for (let i = 0; i < count; i++) {
    checkpoints.push({
      position: spline[i * step],
      radius
    });
  }
  return checkpoints;
}

export const TRACKS: Record<string, TrackDef> = {
  neon_circuit: (() => {
    const keyPoints = [
      { x: 500, y: 500 },
      { x: 1500, y: 500 },
      { x: 2500, y: 1000 },
      { x: 2500, y: 2000 },
      { x: 1500, y: 2500 },
      { x: 500, y: 2000 },
      { x: 1000, y: 1500 }, // Chicane
      { x: 500, y: 1000 }
    ];
    const path = generateSpline(keyPoints, 20);
    return {
      id: 'neon_circuit',
      name: 'Neon Circuit',
      width: 3000,
      height: 3000,
      path,
      checkpoints: generateCheckpoints(path, 10, 300),
      startLine: { 
        p1: { x: path[0].x, y: path[0].y - 200 }, 
        p2: { x: path[0].x, y: path[0].y + 200 },
        angle: 0 // Starting facing right
      },
      laps: 3,
      bgColors: ['#050a1a', '#0a051a']
    };
  })(),
  
  cyber_ring: (() => {
    const keyPoints = [
      { x: 1500, y: 500 },
      { x: 2500, y: 1500 },
      { x: 1500, y: 2500 },
      { x: 500, y: 1500 }
    ]; // Simple oval
    const path = generateSpline(keyPoints, 20);
    return {
      id: 'cyber_ring',
      name: 'Cyber Ring',
      width: 3000,
      height: 3000,
      path,
      checkpoints: generateCheckpoints(path, 4, 300),
      startLine: { 
        p1: { x: path[0].x, y: path[0].y - 200 }, 
        p2: { x: path[0].x, y: path[0].y + 200 },
        angle: 0 
      },
      laps: 5,
      bgColors: ['#1a0510', '#050a1a']
    };
  })()
};

export class TrackManager {
  public getTrack(id: string): TrackDef {
    return TRACKS[id] || TRACKS['neon_circuit'];
  }
}
