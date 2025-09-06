const Player = require('./Player');
const GameState = require('./GameState');
const { v4: uuidv4 } = require('uuid');

class GameRoom {
  constructor(roomId) {
    this.id = roomId;
    this.players = new Map(); // socketId -> Player
    this.gameState = new GameState();
    this.createdAt = new Date();
    this.isActive = true;
    this.timers = new Map();
  }

  addPlayer(socketId, playerName, role) {
    const playerId = uuidv4();
    const player = new Player(playerId, playerName, role, socketId);
    this.players.set(socketId, player);
    return player;
  }

  removePlayer(socketId) {
    this.players.delete(socketId);
    if (this.players.size === 0) {
      this.cleanup();
    }
  }

  getPlayer(socketId) {
    return this.players.get(socketId);
  }

  getPlayersList() {
    return Array.from(this.players.values()).map(player => player.toJSON());
  }

  startGameLoop(io) {
    // 游戏状态更新循环（每3秒）
    const gameLoop = setInterval(() => {
      this.gameState.updateMetrics();
      this.checkGameOver();
      
      io.to(this.id).emit('game-state-update', this.gameState.toJSON());
      
      if (this.gameState.isGameOver) {
        clearInterval(gameLoop);
      }
    }, 3000);

    this.timers.set('gameLoop', gameLoop);
  }

  checkGameOver() {
    const gs = this.gameState;
    if (gs.biboMorale <= 20) {
      gs.isGameOver = true;
      gs.gameOverMessage = "比伯情绪崩溃！任务失败。";
    } else if (gs.showEntertainment <= 10) {
      gs.isGameOver = true;
      gs.gameOverMessage = "收视率归零！节目被取消。";
    } else if (gs.nasaCompliance <= 15) {
      gs.isGameOver = true;
      gs.gameOverMessage = "NASA介入！权限被终止。";
    }
  }

  cleanup() {
    // 清理所有计时器
    this.timers.forEach(timer => clearInterval(timer));
    this.isActive = false;
  }
}

module.exports = GameRoom;