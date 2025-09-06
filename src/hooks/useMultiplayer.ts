import { useState, useEffect, useCallback } from 'react';
import { socketService } from '@/services/socket';
import { Player, GameState, GameRole, ActionLog } from '../types/game';

export const useMultiplayer = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<string>('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [actionLogs, setActionLogs] = useState<ActionLog[]>([]);
  const [myRole, setMyRole] = useState<GameRole>(GameRole.DIRECTOR);

  useEffect(() => {
    const socket = socketService.connect();

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ 连接到服务器');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ 与服务器断开连接');
    });

    socket.on('room-data', (data: { gameState: GameState; players: Player[]; yourRole: GameRole }) => {
      setGameState(data.gameState);
      setPlayers(data.players);
      setMyRole(data.yourRole);
    });

    socket.on('players-update', (updatedPlayers: Player[]) => {
      setPlayers(updatedPlayers);
    });

    socket.on('game-state-update', (newGameState: GameState) => {
      setGameState(newGameState);
    });

    socket.on('action-log', (log: ActionLog) => {
      setActionLogs(prev => [...prev, log].slice(-10));
    });

    socket.on('player-joined', (player: Player) => {
      console.log(`🎮 玩家加入: ${player.name}`);
    });

    socket.on('player-left', (data: { playerId: string }) => {
      setPlayers(prev => prev.filter(p => p.id !== data.playerId));
    });

    socket.on('game-started', () => {
      console.log('🚀 游戏开始！');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinRoom = useCallback((roomId: string, playerName: string, role: GameRole) => {
    const socket = socketService.getSocket();
    if (socket) {
      socket.emit('join-room', { roomId, playerName, role });
      setCurrentRoom(roomId);
      setMyRole(role);
    }
  }, []);

  const sendAction = useCallback((actionType: string, parameters?: any) => {
    const socket = socketService.getSocket();
    if (socket && currentRoom) {
      socket.emit('player-action', {
        roomId: currentRoom,
        actionType,
        parameters
      });
    }
  }, [currentRoom]);

  const toggleReady = useCallback(() => {
    const socket = socketService.getSocket();
    if (socket && currentRoom) {
      socket.emit('player-ready', { roomId: currentRoom });
    }
  }, [currentRoom]);

  return {
    isConnected,
    currentRoom,
    players,
    gameState,
    actionLogs,
    myRole,
    joinRoom,
    sendAction,
    toggleReady
  };
};