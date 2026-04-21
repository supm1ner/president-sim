import { useState, useEffect, useRef } from 'react';
import { useAccountStore } from '../../store/useAccountStore';
import { useGameStore } from '../../store/useGameStore';
import { multiplayer } from '../../services/multiplayerService';

export function OnlineTab() {
  const { currentUser } = useAccountStore();
  const { gameState } = useGameStore();
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [players, setPlayers] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const chatRef = useRef(null);

  const { getLeaderboard } = useAccountStore();

  useEffect(() => {
    setLeaderboard(getLeaderboard());
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    multiplayer.init(currentUser.username);
    refreshRooms();

    const unsubs = [
      multiplayer.on('player_joined', (msg) => {
        if (msg.roomId === currentRoom?.id) {
          setPlayers(msg.room.players);
          addChat(`👋 ${msg.username} вошёл в комнату`, 'system');
        }
        refreshRooms();
      }),
      multiplayer.on('player_left', (msg) => {
        if (msg.roomId === currentRoom?.id) {
          setPlayers(p => p.filter(x => x !== msg.username));
          addChat(`👋 ${msg.username} покинул комнату`, 'system');
        }
        refreshRooms();
      }),
      multiplayer.on('chat', (msg) => {
        if (msg.roomId === currentRoom?.id) {
          addChat(`${msg.from}: ${msg.text}`, 'msg');
        }
      }),
      multiplayer.on('stats_update', (msg) => {
        if (msg.roomId === currentRoom?.id) {
          addChat(`📊 ${msg.from}: Рейтинг ${msg.stats.approval}%, Казна ${msg.stats.treasury}$`, 'stats');
        }
      }),
      multiplayer.on('lobby_refresh', () => refreshRooms()),
    ];

    const interval = setInterval(refreshRooms, 5000);
    return () => {
      unsubs.forEach(u => u());
      clearInterval(interval);
      multiplayer.destroy();
    };
  }, [currentUser, currentRoom?.id]);

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight);
  }, [chat]);

  const refreshRooms = () => {
    const lobby = multiplayer.getLobby().filter(r => Date.now() - r.createdAt < 300_000);
    setRooms(lobby);
  };

  const addChat = (text, type = 'msg') => {
    setChat(c => [...c, { id: Date.now() + Math.random(), text, type }].slice(-50));
  };

  const handleCreate = () => {
    if (!newRoomName.trim()) return;
    const room = multiplayer.createRoom(newRoomName.trim());
    setCurrentRoom(room);
    setPlayers(room.players);
    addChat(`🏠 Комната "${room.name}" создана. ID: ${room.id}`, 'system');
    setNewRoomName('');
    refreshRooms();
  };

  const handleJoin = (room) => {
    const res = multiplayer.joinRoom(room.id);
    if (!res.ok) { addChat(`❌ ${res.msg}`, 'system'); return; }
    setCurrentRoom(res.room);
    setPlayers(res.room.players);
    addChat(`✅ Вы вошли в комнату "${res.room.name}"`, 'system');
  };

  const handleLeave = () => {
    multiplayer.leaveRoom();
    setCurrentRoom(null);
    setPlayers([]);
    addChat('👋 Вы покинули комнату', 'system');
    refreshRooms();
  };

  const handleChat = () => {
    if (!chatInput.trim()) return;
    multiplayer.sendChat(chatInput.trim());
    addChat(`Вы: ${chatInput.trim()}`, 'msg');
    setChatInput('');
  };

  const handleShareStats = () => {
    if (!gameState) return;
    multiplayer.sendStats({ approval: gameState.approval, treasury: gameState.treasury, month: gameState.month });
  };

  if (!currentUser) {
    return (
      <div className="online-tab">
        <div className="card online-login-prompt">
          <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: 12 }}>🔒</div>
          <p style={{ textAlign: 'center', color: 'var(--dim)' }}>Войдите в аккаунт для доступа к онлайн-функциям</p>
        </div>
      </div>
    );
  }

  return (
    <div className="online-tab">
      <div className="online-layout">
        {/* Лобби */}
        <div className="card online-lobby">
          <h3 className="card-title">🌐 Лобби</h3>

          {!currentRoom ? (
            <>
              <div className="create-room-row">
                <input className="room-input" placeholder="Название комнаты..." value={newRoomName} onChange={e => setNewRoomName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} />
                <button className="btn btn-primary btn-sm" onClick={handleCreate}>Создать</button>
              </div>

              <div className="rooms-list">
                {rooms.length === 0 && <div className="empty-state">Нет активных комнат</div>}
                {rooms.map(r => (
                  <div key={r.id} className="room-card">
                    <div className="room-info">
                      <span className="room-name">{r.name}</span>
                      <span className="room-meta">ID: {r.id} · {r.players.length}/4 игроков · Хост: {r.host}</span>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => handleJoin(r)} disabled={r.players.includes(currentUser.username)}>
                      {r.players.includes(currentUser.username) ? 'Вы здесь' : 'Войти'}
                    </button>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={refreshRooms}>🔄 Обновить</button>
            </>
          ) : (
            <div className="room-active">
              <div className="room-active-header">
                <span>🏠 {currentRoom.name} <span className="room-id">#{currentRoom.id}</span></span>
                <button className="btn btn-danger btn-sm" onClick={handleLeave}>Выйти</button>
              </div>
              <div className="room-players">
                {players.map(p => (
                  <div key={p} className={`room-player ${p === currentUser.username ? 'me' : ''}`}>
                    👤 {p} {p === currentRoom.host ? '👑' : ''}
                  </div>
                ))}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleShareStats} style={{ marginTop: 8 }}>
                📊 Поделиться статистикой
              </button>
            </div>
          )}
        </div>

        {/* Чат */}
        <div className="card online-chat">
          <h3 className="card-title">💬 Чат {currentRoom ? `— ${currentRoom.name}` : '(войдите в комнату)'}</h3>
          <div className="chat-messages" ref={chatRef}>
            {chat.length === 0 && <div className="empty-state">Пока тихо...</div>}
            {chat.map(m => (
              <div key={m.id} className={`chat-msg chat-${m.type}`}>{m.text}</div>
            ))}
          </div>
          <div className="chat-input-row">
            <input className="chat-input" placeholder="Сообщение..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleChat()} disabled={!currentRoom} />
            <button className="btn btn-primary btn-sm" onClick={handleChat} disabled={!currentRoom || !chatInput.trim()}>→</button>
          </div>
        </div>

        {/* Таблица лидеров */}
        <div className="card online-leaderboard">
          <h3 className="card-title">🏆 Таблица лидеров</h3>
          {leaderboard.length === 0 ? (
            <div className="empty-state">Пока нет данных</div>
          ) : (
            <div className="leaderboard-list">
              {leaderboard.map((u, i) => (
                <div key={u.username} className={`lb-row ${u.username === currentUser.username ? 'me' : ''}`}>
                  <span className="lb-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}</span>
                  <span className="lb-avatar">{u.avatar}</span>
                  <span className="lb-name">{u.username}</span>
                  <span className="lb-score">{u.bestMonth} мес.</span>
                  <span className="lb-approval">{u.bestApproval}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
