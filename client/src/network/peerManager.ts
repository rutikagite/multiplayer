import { SignalingClient } from './signalingClient';
import { P2PMessage } from '../types/network';
import { GameSync } from './gameSync';

const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ]
};

export class PeerManager {
  private peers: Map<string, RTCPeerConnection> = new Map();
  private dataChannels: Map<string, RTCDataChannel> = new Map();
  private signaling: SignalingClient;
  private gameSync: GameSync;

  constructor(_myId: string, signaling: SignalingClient) {
    this.signaling = signaling;
    this.gameSync = new GameSync();
  }

  public initiateConnection(targetId: string) {
    if (this.peers.has(targetId)) return;

    const pc = this.createPeerConnection(targetId);
    
    // Create data channel (unreliable for low latency game sync)
    const dc = pc.createDataChannel('gameData', {
      ordered: false,
      maxRetransmits: 0 // UDP-like behavior
    });
    
    this.setupDataChannel(targetId, dc);
    this.dataChannels.set(targetId, dc);

    pc.createOffer()
      .then(offer => pc.setLocalDescription(offer))
      .then(() => {
        this.signaling.sendOffer(targetId, pc.localDescription);
      })
      .catch(e => console.error('Error creating offer', e));
  }

  public handleOffer(senderId: string, offer: RTCSessionDescriptionInit) {
    let pc = this.peers.get(senderId);
    if (!pc) {
      pc = this.createPeerConnection(senderId);
    }

    pc.setRemoteDescription(new RTCSessionDescription(offer))
      .then(() => pc!.createAnswer())
      .then(answer => pc!.setLocalDescription(answer))
      .then(() => {
        this.signaling.sendAnswer(senderId, pc!.localDescription);
      })
      .catch(e => console.error('Error handling offer', e));
  }

  public handleAnswer(senderId: string, answer: RTCSessionDescriptionInit) {
    const pc = this.peers.get(senderId);
    if (pc) {
      pc.setRemoteDescription(new RTCSessionDescription(answer))
        .catch(e => console.error('Error setting remote description', e));
    }
  }

  public handleCandidate(senderId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peers.get(senderId);
    if (pc) {
      pc.addIceCandidate(new RTCIceCandidate(candidate))
        .catch(e => console.error('Error adding ice candidate', e));
    }
  }

  public removePeer(peerId: string) {
    const pc = this.peers.get(peerId);
    if (pc) {
      pc.close();
      this.peers.delete(peerId);
    }
    const dc = this.dataChannels.get(peerId);
    if (dc) {
      dc.close();
      this.dataChannels.delete(peerId);
    }
    this.gameSync.removePeer(peerId);
  }

  public broadcast(msg: P2PMessage) {
    const data = JSON.stringify(msg);
    this.dataChannels.forEach(dc => {
      if (dc.readyState === 'open') {
        try {
          dc.send(data);
        } catch (e) {
          console.warn('Failed to send on datachannel', e);
        }
      }
    });
  }

  private createPeerConnection(peerId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    this.peers.set(peerId, pc);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.signaling.sendCandidate(peerId, event.candidate);
      }
    };

    pc.ondatachannel = (event) => {
      const dc = event.channel;
      this.setupDataChannel(peerId, dc);
      this.dataChannels.set(peerId, dc);
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
        this.removePeer(peerId);
      }
    };

    return pc;
  }

  private setupDataChannel(peerId: string, dc: RTCDataChannel) {
    dc.onopen = () => console.log(`DataChannel open with ${peerId}`);
    dc.onclose = () => console.log(`DataChannel closed with ${peerId}`);
    dc.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as P2PMessage;
        this.gameSync.handleMessage(peerId, msg);
      } catch (e) {
        // Ignore parse errors from malformed packets
      }
    };
  }

  public getGameSync(): GameSync {
    return this.gameSync;
  }

  public destroy() {
    this.peers.forEach(pc => pc.close());
    this.dataChannels.forEach(dc => dc.close());
    this.peers.clear();
    this.dataChannels.clear();
  }
}
