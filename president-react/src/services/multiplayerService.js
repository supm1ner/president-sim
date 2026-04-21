// Простой P2P через BroadcastChannel (вкладки одного браузера)
// + симуляция онлайна через localStorage events для демо
// В реальном проекте заменить на WebSocket сервер

const CHANNEL_NAME = 'president_multiplayer';
const LOBBY_KEY    = 'president_lobby_v1';

class MultiplayerService {
  constructor() {
    this.channel = null;
    this.listeners = {};
    this.roomId = null;
    this.username = null;
  }

  init(username) {
    this.username = username;
    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.channel.onmessage = (e) => this._dispatch(e.data);
  }

  destroy() {
    this.channel?.close();
    this.channel = null;
    this.listeners = {};
  }

  on(event, cb) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
    return () => { this.listeners[event] = this.listeners[event].filter(x => x !== cb); };
  }

  _dispatch(msg) {
    if (msg.to && msg.to !== this.username) return;
    const cbs = this.listeners[msg.type] || [];
    cbs.forEach(cb => cb(msg));
  }

  _send(data) {
    this.channel?.postMessage({ ...data, from: this.username, ts: Date.now() });
  }

  // ── Лобби ──────────────────────────────────────────────────
  getLobby() {
    try { return JSON.parse(localStorage.getItem(LOBBY_KEY) || '[]'); }
    catch { return []; }
  }

  _saveLobby(rooms) {
    localStorage.setItem(LOBBY_KEY, JSON.stringify(rooms));
  }

  createRoom(roomName) {
    const rooms = this.getLobby().filter(r => Date.now() - r.createdAt < 300_000); // 5 мин TTL
    const room = { id: Math.random().toString(36).slice(2, 8).toUpperCase(), name: roomName, host: this.username, players: [this.username], createdAt: Date.now(), status: 'waiting' };
    this._saveLobby([...rooms, room]);
    this.roomId = room.id;
    this._send({ type: 'room_created', room });
    return room;
  }

  joinRoom(roomId) {
    const rooms = this.getLobby();
    const room = rooms.find(r => r.id === roomId);
    if (!room) return { ok: false, msg: 'Комната не найдена' };
    if (room.players.length >= 4) return { ok: false, msg: 'Комната заполнена' };
    if (!room.players.includes(this.username)) room.players.push(this.username);
    this._saveLobby(rooms);
    this.roomId = roomId;
    this._send({ type: 'player_joined', roomId, username: this.username, room });
    return { ok: true, room };
  }

  leaveRoom() {
    if (!this.roomId) return;
    const rooms = this.getLobby();
    const room = rooms.find(r => r.id === this.roomId);
    if (room) {
      room.players = room.players.filter(p => p !== this.username);
      if (room.players.length === 0) {
        this._saveLobby(rooms.filter(r => r.id !== this.roomId));
      } else {
        this._saveLobby(rooms);
      }
    }
    this._send({ type: 'player_left', roomId: this.roomId, username: this.username });
    this.roomId = null;
  }

  // ── Игровые сообщения ──────────────────────────────────────
  sendStats(stats) {
    this._send({ type: 'stats_update', roomId: this.roomId, stats });
  }

  sendChat(text) {
    this._send({ type: 'chat', roomId: this.roomId, text });
  }

  sendChallenge(to, type) {
    this._send({ type: 'challenge', to, challengeType: type, roomId: this.roomId });
  }

  refreshLobby() {
    this._send({ type: 'lobby_refresh' });
  }
}

export const multiplayer = new MultiplayerService();
