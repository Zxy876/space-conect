class GameState {
  constructor() {
    this.biboMorale = 70;
    this.showEntertainment = 50;
    this.nasaCompliance = 80;
    this.signalStrength = 75;
    this.bandwidth = 4;
    this.latency = 320;
    this.connectionStability = 85;
    this.delayedCommands = [];
    this.isGameOver = false;
    this.gameOverMessage = "";
    this.startedAt = new Date();
    this.lastUpdated = new Date();
  }

  updateMetrics() {
    // 自然衰减
    this.showEntertainment = Math.max(this.showEntertainment - 1.5, 0);
    this.biboMorale = Math.max(this.biboMorale - 0.8, 0);
    this.nasaCompliance = Math.max(this.nasaCompliance - 0.3, 0);
    
    // 网络波动
    this.signalStrength += Math.random() * 10 - 5;
    this.bandwidth += Math.random() * 1 - 0.5;
    this.latency += Math.random() * 40 - 20;
    this.connectionStability += Math.random() * 6 - 3;
    
    // 限制范围
    this.signalStrength = Math.max(0, Math.min(100, this.signalStrength));
    this.bandwidth = Math.max(1, Math.min(10, this.bandwidth));
    this.latency = Math.max(100, Math.min(800, this.latency));
    this.connectionStability = Math.max(50, Math.min(100, this.connectionStability));
    
    this.lastUpdated = new Date();
  }

  toJSON() {
    return {
      biboMorale: Math.round(this.biboMorale),
      showEntertainment: Math.round(this.showEntertainment),
      nasaCompliance: Math.round(this.nasaCompliance),
      signalStrength: Math.round(this.signalStrength),
      bandwidth: parseFloat(this.bandwidth.toFixed(1)),
      latency: Math.round(this.latency),
      connectionStability: Math.round(this.connectionStability),
      isGameOver: this.isGameOver,
      gameOverMessage: this.gameOverMessage,
      startedAt: this.startedAt.toISOString(),
      lastUpdated: this.lastUpdated.toISOString()
    };
  }
}

module.exports = GameState;