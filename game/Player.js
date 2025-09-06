class Player {
  constructor(id, name, role, socketId) {
    this.id = id;
    this.name = name;
    this.role = role; // 'director', 'technician', 'communicator'
    this.socketId = socketId;
    this.joinedAt = new Date();
    this.isReady = false;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      role: this.role,
      isReady: this.isReady,
      joinedAt: this.joinedAt.toISOString()
    };
  }
}

module.exports = Player;