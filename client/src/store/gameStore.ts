/// <reference types="vite/client" />
import { create } from 'zustand';
import { PlayerState, GamePhase } from '../types/game';
import { SignalingClient } from '../network/signalingClient';
import { PeerManager } from '../network/peerManager';

interface GameStore {
  // Connection State
  isConnected: boolean;
  signaling: SignalingClient | null;
  peerManager: PeerManager | null;
  
  // Room State
  roomId: string | null;
  myId: string;
  myName: string;
  
  // Game State
  phase: GamePhase;
  players: Record<string, PlayerState>;
  trackId: string;
  myCarId: string;
  
  // Actions
  connectToSignaling: () => void;
  disconnectFromSignaling: () => void;
  createRoom: (name: string) => void;
  joinRoom: (roomId: string, name: string) => void;
  toggleReady: () => void;
  setCarSelection: (carId: string) => void;
  startGame: () => void;
  
  // Internal Updates (called by network layer)
  _setConnected: (connected: boolean) => void;
  _setRoomId: (id: string) => void;
  _addPlayer: (player: PlayerState) => void;
  _removePlayer: (id: string) => void;
  _updatePlayer: (id: string, updates: Partial<PlayerState>) => void;
  _setPhase: (phase: GamePhase) => void;
  _setHost: (id: string) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useGameStore = create<GameStore>((set, get) => ({
  isConnected: false,
  signaling: null,
  peerManager: null,
  
  roomId: null,
  myId: generateId(),
  myName: 'Player',
  
  phase: 'LOBBY',
  players: {},
  trackId: 'neon_circuit',
  myCarId: 'specter',
  
  connectToSignaling: () => {
    if (get().signaling) return;
    
    const wsUrl = import.meta.env.VITE_SIGNALING_URL || 'ws://localhost:10000';
    const sigClient = new SignalingClient(wsUrl, get().myId);
    const pManager = new PeerManager(get().myId, sigClient);
    
    set({ signaling: sigClient, peerManager: pManager });
  },
  
  disconnectFromSignaling: () => {
    const { signaling, peerManager } = get();
    if (signaling) signaling.disconnect();
    if (peerManager) peerManager.destroy();
    set({ signaling: null, peerManager: null, isConnected: false });
  },
  
  createRoom: (name: string) => {
    const { signaling } = get();
    set({ myName: name });
    if (signaling) signaling.createRoom();
  },
  
  joinRoom: (roomId: string, name: string) => {
    const { signaling } = get();
    set({ myName: name });
    if (signaling) signaling.joinRoom(roomId);
  },
  
  toggleReady: () => {
    const { signaling, myId, players } = get();
    if (signaling) {
      signaling.toggleReady();
      // optimistic update
      const me = players[myId];
      if (me) {
        set(state => ({
          players: { ...state.players, [myId]: { ...me, isReady: !me.isReady } }
        }));
      }
    }
  },
  
  setCarSelection: (carId: string) => {
    const { myId, players, peerManager } = get();
    set({ myCarId: carId });
    
    // Optimistic local update
    const me = players[myId];
    if (me) {
      set(state => ({
        players: { ...state.players, [myId]: { ...me, carId } }
      }));
    }
    
    // Broadcast car selection via WebRTC if connected
    if (peerManager && get().roomId) {
      peerManager.broadcast({
        t: 'EVENT',
        d: { type: 'CAR_SELECTED', playerId: myId, carId }
      });
    }
  },
  
  startGame: () => {
    const { signaling } = get();
    if (signaling) signaling.startGame();
  },
  
  _setConnected: (connected: boolean) => set({ isConnected: connected }),
  _setRoomId: (id: string) => set({ roomId: id }),
  _addPlayer: (player: PlayerState) => set(state => ({ 
    players: { ...state.players, [player.id]: player } 
  })),
  _removePlayer: (id: string) => set(state => {
    const newPlayers = { ...state.players };
    delete newPlayers[id];
    return { players: newPlayers };
  }),
  _updatePlayer: (id: string, updates: Partial<PlayerState>) => set(state => {
    if (!state.players[id]) return state;
    return {
      players: { ...state.players, [id]: { ...state.players[id], ...updates } }
    };
  }),
  _setPhase: (phase: GamePhase) => set({ phase }),
  _setHost: (id: string) => set(state => {
    const newPlayers = { ...state.players };
    // reset all to non-host
    Object.keys(newPlayers).forEach(k => newPlayers[k].isHost = false);
    if (newPlayers[id]) newPlayers[id].isHost = true;
    return { players: newPlayers };
  })
}));
