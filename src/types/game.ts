// src/types/game.ts
export class Player {
  constructor(
    public id: string,
    public name: string,
    public role: GameRole,
    public isReady: boolean,
    public joinedAt: string
  ) {}
}

export enum GameRole {
  DIRECTOR = 'director',
  TECHNICIAN = 'technician', 
  COMMUNICATOR = 'communicator',
  OBSERVER = 'observer'
}


export class GameState {
  constructor(
    public biboMorale: number,
    public showEntertainment: number,
    public nasaCompliance: number,
    public signalStrength: number,
    public bandwidth: number,
    public latency: number,
    public connectionStability: number,
    public isGameOver: boolean,
    public gameOverMessage: string,
    public startedAt: string,
    public lastUpdated: string
  ) {}
}

export class ActionLog {
  constructor(
    public player: string,
    public action: string,
    public parameters?: Record<string, unknown>,
    public timestamp: string = new Date().toISOString()
  ) {}
}