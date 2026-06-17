import { CarDef } from '../types/game';

export const CARS: Record<string, CarDef> = {
  specter: {
    id: 'specter',
    name: 'Specter V-1',
    color: '#1a1a24',
    glowColor: '#00d4ff', // Electric Blue
    stats: {
      acceleration: 800,
      topSpeed: 600,
      handling: 2.5,
      boostPower: 1200
    }
  },
  phantom: {
    id: 'phantom',
    name: 'Phantom GT',
    color: '#2a1538',
    glowColor: '#b400ff', // Neon Purple
    stats: {
      acceleration: 900,
      topSpeed: 550,
      handling: 3.0,
      boostPower: 1100
    }
  },
  pulsar: {
    id: 'pulsar',
    name: 'Pulsar XR',
    color: '#0a2e28',
    glowColor: '#00ffe0', // Cyan
    stats: {
      acceleration: 750,
      topSpeed: 650,
      handling: 2.0,
      boostPower: 1400
    }
  },
  nova: {
    id: 'nova',
    name: 'Nova Blitz',
    color: '#380b2d',
    glowColor: '#ff00c8', // Magenta
    stats: {
      acceleration: 1000,
      topSpeed: 500,
      handling: 3.5,
      boostPower: 1000
    }
  },
  quasar: {
    id: 'quasar',
    name: 'Quasar Drift',
    color: '#382200',
    glowColor: '#ff9900', // Neon Orange
    stats: {
      acceleration: 850,
      topSpeed: 580,
      handling: 4.0, // Best drifting
      boostPower: 1150
    }
  },
  eclipse: {
    id: 'eclipse',
    name: 'Eclipse X',
    color: '#111111',
    glowColor: '#ff3333', // Crimson Red
    stats: {
      acceleration: 700,
      topSpeed: 700, // Highest speed
      handling: 1.8,
      boostPower: 1500
    }
  },
  nebula: {
    id: 'nebula',
    name: 'Nebula 9',
    color: '#0d2215',
    glowColor: '#33ff33', // Toxic Green
    stats: {
      acceleration: 820,
      topSpeed: 590,
      handling: 2.8,
      boostPower: 1250
    }
  },
  void: {
    id: 'void',
    name: 'The Void',
    color: '#000000',
    glowColor: '#ffffff', // Pure White Glow
    stats: {
      acceleration: 880,
      topSpeed: 620,
      handling: 2.6,
      boostPower: 1300
    }
  }
};

export class CarManager {
  public getCarDef(id: string): CarDef {
    return CARS[id] || CARS['specter'];
  }

  public getAllCars(): CarDef[] {
    return Object.values(CARS);
  }
}
