import React, { useState } from 'react';
import { useMultiplayer } from '../../hooks/useMultiplayer';
import { CircularGauge } from '../game/CircularGauge';
import { Users, Play, Send } from 'lucide-react';

export const GameRoom: React.FC = () => {
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('room-' + Math.random().toString(36).substr(2, 5));
  const [selectedRole, setSelectedRole] = useState('director');
  
  const { 
    isConnected, 
    players, 
    gameState, 
    actionLogs,  // 确保这里解构了 actionLogs
    joinRoom, 
    sendAction,
    toggleReady 
  } = useMultiplayer();

  // ... 其余代码

  const handleJoinRoom = () => {
    if (playerName && roomId) {
      joinRoom(roomId, playerName, selectedRole as any);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>正在连接服务器...</p>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold mb-6">🎮 加入游戏房间</h1>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">你的名字</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
                placeholder="输入你的名字"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">房间ID</label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
                placeholder="输入房间ID"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">选择角色</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
              >
                <option value="director">导演</option>
                <option value="technician">技术员</option>
                <option value="communicator">沟通员</option>
                <option value="observer">观察员</option>
              </select>
            </div>
            
            <button
              onClick={handleJoinRoom}
              className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md font-medium"
            >
              加入房间
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      {/* 顶部状态栏 */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold">🚀 StellarNet 多人模式</h1>
          <p className="text-gray-400">房间: {roomId}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Users className="w-5 h-5" />
          <span>{players.length} 人在线</span>
        </div>
      </div>

      {/* 游戏内容 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* 仪表盘区域 */}
        <div className="col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CircularGauge
              title="比伯情绪"
              value={gameState.biboMorale}
              maxValue={100}
              criticalThreshold={25}
              safeColor="#10b981"
              dangerColor="#ef4444"
              size={120}
            />
            <CircularGauge
              title="节目娱乐性"
              value={gameState.showEntertainment}
              maxValue={100}
              criticalThreshold={20}
              safeColor="#3b82f6"
              dangerColor="#ef4444"
              size={120}
            />
            <CircularGauge
              title="NASA合规性"
              value={gameState.nasaCompliance}
              maxValue={100}
              criticalThreshold={20}
              safeColor="#8b5cf6"
              dangerColor="#ef4444"
              size={120}
            />
          </div>
        </div>

        {/* 玩家列表 */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-3">👥 玩家列表</h3>
          <div className="space-y-2">
            {players.map((player) => (
              <div key={player.id} className="flex items-center justify-between p-2 bg-gray-700 rounded">
                <div>
                  <span className="font-medium">{player.name}</span>
                  <span className="text-gray-400 text-sm ml-2">({player.role})</span>
                </div>
                {player.isReady && <span className="text-green-400">✅</span>}
              </div>
            ))}
          </div>
          <button
            onClick={toggleReady}
            className="w-full mt-4 bg-green-600 hover:bg-green-700 px-3 py-2 rounded-md font-medium"
          >
            <Play className="w-4 h-4 inline mr-2" />
            准备开始
          </button>
        </div>
      </div>

      {/* 操作区域 */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="font-semibold mb-3">🎮 操作面板</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button
            onClick={() => sendAction('boost-signal')}
            className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md"
          >
            增强信号
          </button>
          <button
            onClick={() => sendAction('optimize-bandwidth')}
            className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-md"
          >
            优化带宽
          </button>
          <button
            onClick={() => sendAction('reduce-latency')}
            className="bg-green-600 hover:bg-green-700 px-3 py-2 rounded-md"
          >
            降低延迟
          </button>
          <button
            onClick={() => sendAction('cheer-up-bibo')}
            className="bg-yellow-600 hover:bg-yellow-700 px-3 py-2 rounded-md"
          >
            鼓励比伯
          </button>
        </div>
      </div>

      {/* 聊天/日志区域 */}
      <div className="mt-6 bg-gray-800 rounded-lg p-4">
        <h3 className="font-semibold mb-3">📋 活动日志</h3>
        <div className="h-32 overflow-y-auto space-y-1">
          {[...actionLogs].reverse().map((log, index) => (
            <div key={index} className="text-sm text-gray-300">
              [{new Date(log.timestamp).toLocaleTimeString()}] {log.player}: {log.action}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};