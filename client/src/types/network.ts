// Messages sent over WebSocket (Signaling)
export type SignalingMessage =
  | { type: 'CREATE_ROOM'; playerId: string }
  | { type: 'JOIN_ROOM'; roomId: string; playerId: string }
  | { type: 'ROOM_CREATED'; roomId: string; players: any[] }
  | { type: 'ROOM_JOINED'; roomId: string; players: any[] }
  | { type: 'PLAYER_JOINED'; player: any }
  | { type: 'PLAYER_LEFT'; playerId: string }
  | { type: 'TOGGLE_READY' }
  | { type: 'PLAYER_READY_CHANGED'; playerId: string; isReady: boolean }
  | { type: 'START_GAME' }
  | { type: 'GAME_STARTED' }
  | { type: 'HOST_MIGRATED'; newHostId: string }
  | { type: 'ERROR'; message: string }
  | { type: 'WEBRTC_OFFER'; targetId: string; payload: any; senderId?: string }
  | { type: 'WEBRTC_ANSWER'; targetId: string; payload: any; senderId?: string }
  | { type: 'WEBRTC_ICE_CANDIDATE'; targetId: string; payload: any; senderId?: string };

// Messages sent over WebRTC DataChannels (P2P)
export type P2PMessageType = 'SYNC' | 'EVENT';

export interface SyncData {
  id: string;
  p: [number, number]; // position x, y
  v: [number, number]; // velocity x, y
  a: number;           // angle
  s: number;           // speed
  b: boolean;          // isBoosting
  d: boolean;          // isDrifting
  t: number;           // timestamp for interpolation
}

export interface P2PMessage {
  t: P2PMessageType;
  d: SyncData | any;
}
