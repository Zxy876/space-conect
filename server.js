const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const GameRoom = require('./game/GameRoom');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // 生产环境改为你的前端地址
    methods: ["GET", "POST"]
  }
});

// 存储所有游戏房间
const gameRooms = new Map();

// HTTP路由 - 获取房间信息
app.get('/api/rooms/:roomId', (req, res) => {
  const room = gameRooms.get(req.params.roomId);
  if (!room) {
    return res.status(404).json({ error: '房间不存在' });
  }
  res.json({
    roomId: room.id,
    playerCount: room.players.size,
    createdAt: room.createdAt.toISOString(),
    isActive: room.isActive
  });
});

// Socket.io连接处理
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);

  // 加入房间
  socket.on('join-room', (data) => {
    const { roomId, playerName, role } = data;
    
    // 创建或获取房间
    if (!gameRooms.has(roomId)) {
      gameRooms.set(roomId, new GameRoom(roomId));
      console.log('创建新房间:', roomId);
    }
    
    const room = gameRooms.get(roomId);
    
    // 添加玩家到房间
    const player = room.addPlayer(socket.id, playerName, role);
    socket.join(roomId);
    
    // 通知房间内其他玩家
    socket.to(roomId).emit('player-joined', player.toJSON());
    
    // 发送当前游戏状态和玩家列表给新玩家
    socket.emit('room-data', {
      gameState: room.gameState.toJSON(),
      players: room.getPlayersList(),
      yourRole: role
    });
    
    // 更新所有玩家的玩家列表
    io.to(roomId).emit('players-update', room.getPlayersList());
    
    console.log(`玩家 ${playerName} 加入房间 ${roomId}`);
  });

  // 玩家准备状态
  socket.on('player-ready', (data) => {
    const { roomId } = data;
    const room = gameRooms.get(roomId);
    if (room) {
      const player = room.getPlayer(socket.id);
      if (player) {
        player.isReady = !player.isReady;
        io.to(roomId).emit('players-update', room.getPlayersList());
        
        // 检查是否所有玩家都准备好了
        const allReady = Array.from(room.players.values()).every(p => p.isReady);
        if (allReady && room.players.size >= 2) {
          room.startGameLoop(io);
          io.to(roomId).emit('game-started');
        }
      }
    }
  });

  // 玩家动作处理
  socket.on('player-action', (data) => {
    const { roomId, actionType, parameters } = data;
    const room = gameRooms.get(roomId);
    
    if (room && !room.gameState.isGameOver) {
      const player = room.getPlayer(socket.id);
      
      // 记录动作日志
      const actionLog = {
        player: player.name,
        action: actionType,
        parameters,
        timestamp: new Date().toISOString()
      };
      
      // 广播给所有玩家
      io.to(roomId).emit('action-log', actionLog);
      
      // 处理特定动作
      handlePlayerAction(room, player, actionType, parameters);
    }
  });

  // 断开连接处理
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
    
    // 从所有房间中移除玩家
    gameRooms.forEach((room, roomId) => {
      if (room.players.has(socket.id)) {
        const player = room.getPlayer(socket.id);
        room.removePlayer(socket.id);
        
        // 通知其他玩家
        socket.to(roomId).emit('player-left', { playerId: player.id });
        io.to(roomId).emit('players-update', room.getPlayersList());
        
        console.log(`玩家 ${player.name} 离开房间 ${roomId}`);
      }
    });
  });
});

// 处理玩家动作
function handlePlayerAction(room, player, actionType, parameters) {
  const gs = room.gameState;
  
  switch (actionType) {
    case 'boost-signal':
      gs.signalStrength = Math.min(100, gs.signalStrength + 15);
      break;
      
    case 'optimize-bandwidth':
      gs.bandwidth = Math.min(10, gs.bandwidth + 1.5);
      break;
      
    case 'reduce-latency':
      gs.latency = Math.max(100, gs.latency - 80);
      break;
      
    case 'cheer-up-bibo':
      gs.biboMorale = Math.min(100, gs.biboMorale + 20);
      break;
      
    default:
      console.log('未知动作:', actionType);
  }
}

// 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 多人游戏服务器运行在端口 ${PORT}`);
  console.log(`📡 Socket.io 端点: http://localhost:${PORT}`);
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  gameRooms.forEach(room => room.cleanup());
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});