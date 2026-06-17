import { SignalingMessage } from '../types/network';
import { useGameStore } from '../store/gameStore';

export class SignalingClient {
  private ws: WebSocket | null = null;
  private url: string;
  private myId: string;
  private reconnectAttempts = 0;

  constructor(url: string, myId: string) {
    this.url = url;
    this.myId = myId;
    this.connect();
  }

  private connect() {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log('Connected to signaling server');
      useGameStore.getState()._setConnected(true);
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as SignalingMessage;
        this.handleMessage(msg);
      } catch (e) {
        console.error('Failed to parse signaling message', e);
      }
    };

    this.ws.onclose = () => {
      console.log('Disconnected from signaling server');
      useGameStore.getState()._setConnected(false);
      this.attemptReconnect();
    };

    this.ws.onerror = (err) => {
      console.error('Signaling WebSocket error:', err);
    };
  }

  private attemptReconnect() {
    if (this.reconnectAttempts > 5) {
      console.error('Max reconnect attempts reached');
      return;
    }
    this.reconnectAttempts++;
    setTimeout(() => this.connect(), 2000 * this.reconnectAttempts);
  }

  private handleMessage(msg: SignalingMessage) {
    const store = useGameStore.getState();
    const peerManager = store.peerManager;

    switch (msg.type) {
      case 'ROOM_CREATED':
        store._setRoomId(msg.roomId);
        store._addPlayer(this.createPlayerState(msg.players[0]));
        break;

      case 'ROOM_JOINED':
        store._setRoomId(msg.roomId);
        msg.players.forEach(p => store._addPlayer(this.createPlayerState(p)));
        // Initiate WebRTC connections to all existing players
        if (peerManager) {
          msg.players.forEach(p => {
            if (p.id !== this.myId) {
              peerManager.initiateConnection(p.id);
            }
          });
        }
        break;

      case 'PLAYER_JOINED':
        store._addPlayer(this.createPlayerState(msg.player));
        break;

      case 'PLAYER_LEFT':
        store._removePlayer(msg.playerId);
        if (peerManager) peerManager.removePeer(msg.playerId);
        break;

      case 'PLAYER_READY_CHANGED':
        store._updatePlayer(msg.playerId, { isReady: msg.isReady });
        break;

      case 'GAME_STARTED':
        store._setPhase('COUNTDOWN');
        break;

      case 'HOST_MIGRATED':
        store._setHost(msg.newHostId);
        break;

      case 'ERROR':
        alert(`Error: ${msg.message}`); // Basic error handling
        break;

      // WebRTC specific messages
      case 'WEBRTC_OFFER':
        if (peerManager && msg.senderId) {
          peerManager.handleOffer(msg.senderId, msg.payload);
        }
        break;

      case 'WEBRTC_ANSWER':
        if (peerManager && msg.senderId) {
          peerManager.handleAnswer(msg.senderId, msg.payload);
        }
        break;

      case 'WEBRTC_ICE_CANDIDATE':
        if (peerManager && msg.senderId) {
          peerManager.handleCandidate(msg.senderId, msg.payload);
        }
        break;
    }
  }

  private createPlayerState(data: any) {
    return {
      id: data.id,
      name: `Player ${data.id.substring(0,4)}`,
      carId: 'specter', // default
      isHost: data.isHost,
      isReady: data.isReady,
      position: { x: 0, y: 0 },
      velocity: { x: 0, y: 0 },
      angle: 0,
      speed: 0,
      isBoosting: false,
      isDrifting: false,
      lap: 0,
      currentCheckpoint: 0,
      finishTime: null
    };
  }

  // Actions sent to server
  public createRoom() {
    this.send({ type: 'CREATE_ROOM', playerId: this.myId });
  }

  public joinRoom(roomId: string) {
    this.send({ type: 'JOIN_ROOM', roomId, playerId: this.myId });
  }

  public toggleReady() {
    this.send({ type: 'TOGGLE_READY' });
  }

  public startGame() {
    this.send({ type: 'START_GAME' });
  }

  public sendOffer(targetId: string, payload: any) {
    this.send({ type: 'WEBRTC_OFFER', targetId, payload });
  }

  public sendAnswer(targetId: string, payload: any) {
    this.send({ type: 'WEBRTC_ANSWER', targetId, payload });
  }

  public sendCandidate(targetId: string, payload: any) {
    this.send({ type: 'WEBRTC_ICE_CANDIDATE', targetId, payload });
  }

  private send(msg: SignalingMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
