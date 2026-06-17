"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const http = __importStar(require("http"));
const PORT = process.env.PORT || 10000;
const server = http.createServer();
const wss = new ws_1.WebSocketServer({ server });
const rooms = new Map();
function generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}
function broadcastToRoom(roomId, message, excludePlayerId) {
    const room = rooms.get(roomId);
    if (!room)
        return;
    const messageStr = JSON.stringify(message);
    for (const [playerId, player] of room.players.entries()) {
        if (playerId !== excludePlayerId && player.ws.readyState === ws_1.WebSocket.OPEN) {
            player.ws.send(messageStr);
        }
    }
}
wss.on('connection', (ws) => {
    let currentPlayerId = null;
    let currentRoomId = null;
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message.toString());
            switch (data.type) {
                case 'CREATE_ROOM': {
                    const roomId = generateRoomCode();
                    const playerId = data.playerId;
                    rooms.set(roomId, {
                        id: roomId,
                        players: new Map([[playerId, { id: playerId, ws, isHost: true, isReady: false }]]),
                        hasStarted: false
                    });
                    currentPlayerId = playerId;
                    currentRoomId = roomId;
                    ws.send(JSON.stringify({
                        type: 'ROOM_CREATED',
                        roomId,
                        players: [{ id: playerId, isHost: true, isReady: false }]
                    }));
                    break;
                }
                case 'JOIN_ROOM': {
                    const roomId = data.roomId.toUpperCase();
                    const playerId = data.playerId;
                    const room = rooms.get(roomId);
                    if (!room) {
                        ws.send(JSON.stringify({ type: 'ERROR', message: 'Room not found' }));
                        return;
                    }
                    if (room.players.size >= 8) {
                        ws.send(JSON.stringify({ type: 'ERROR', message: 'Room is full' }));
                        return;
                    }
                    if (room.hasStarted) {
                        ws.send(JSON.stringify({ type: 'ERROR', message: 'Game has already started' }));
                        return;
                    }
                    currentPlayerId = playerId;
                    currentRoomId = roomId;
                    room.players.set(playerId, { id: playerId, ws, isHost: false, isReady: false });
                    // Tell the new player about existing players
                    const playersList = Array.from(room.players.values()).map(p => ({
                        id: p.id,
                        isHost: p.isHost,
                        isReady: p.isReady
                    }));
                    ws.send(JSON.stringify({
                        type: 'ROOM_JOINED',
                        roomId,
                        players: playersList
                    }));
                    // Tell existing players about the new player
                    broadcastToRoom(roomId, {
                        type: 'PLAYER_JOINED',
                        player: { id: playerId, isHost: false, isReady: false }
                    }, playerId);
                    break;
                }
                case 'TOGGLE_READY': {
                    if (!currentRoomId || !currentPlayerId)
                        return;
                    const room = rooms.get(currentRoomId);
                    if (!room)
                        return;
                    const player = room.players.get(currentPlayerId);
                    if (player) {
                        player.isReady = !player.isReady;
                        broadcastToRoom(currentRoomId, {
                            type: 'PLAYER_READY_CHANGED',
                            playerId: currentPlayerId,
                            isReady: player.isReady
                        });
                    }
                    break;
                }
                case 'START_GAME': {
                    if (!currentRoomId || !currentPlayerId)
                        return;
                    const room = rooms.get(currentRoomId);
                    if (!room)
                        return;
                    const player = room.players.get(currentPlayerId);
                    if (player && player.isHost) {
                        room.hasStarted = true;
                        broadcastToRoom(currentRoomId, { type: 'GAME_STARTED' });
                    }
                    break;
                }
                // WebRTC Signaling
                case 'WEBRTC_OFFER':
                case 'WEBRTC_ANSWER':
                case 'WEBRTC_ICE_CANDIDATE': {
                    if (!currentRoomId || !currentPlayerId)
                        return;
                    const room = rooms.get(currentRoomId);
                    if (!room)
                        return;
                    const targetPlayer = room.players.get(data.targetId);
                    if (targetPlayer && targetPlayer.ws.readyState === ws_1.WebSocket.OPEN) {
                        targetPlayer.ws.send(JSON.stringify({
                            type: data.type,
                            senderId: currentPlayerId,
                            payload: data.payload
                        }));
                    }
                    break;
                }
            }
        }
        catch (error) {
            console.error('Error handling message:', error);
        }
    });
    ws.on('close', () => {
        if (currentRoomId && currentPlayerId) {
            const room = rooms.get(currentRoomId);
            if (room) {
                const player = room.players.get(currentPlayerId);
                room.players.delete(currentPlayerId);
                broadcastToRoom(currentRoomId, {
                    type: 'PLAYER_LEFT',
                    playerId: currentPlayerId
                });
                if (room.players.size === 0) {
                    rooms.delete(currentRoomId);
                }
                else if (player && player.isHost) {
                    // Host migration
                    const nextHost = Array.from(room.players.values())[0];
                    nextHost.isHost = true;
                    broadcastToRoom(currentRoomId, {
                        type: 'HOST_MIGRATED',
                        newHostId: nextHost.id
                    });
                }
            }
        }
    });
});
server.listen(PORT, () => {
    console.log(`Signaling server running on port ${PORT}`);
});
