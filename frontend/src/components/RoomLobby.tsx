'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

interface Room {
  id: string;
  name: string;
  description: string;
  type: 'mini_chat' | 'stage';
  currentParticipants: number;
  maxParticipants: number;
  host: {
    id: string;
    username: string;
    walletAddress: string;
  };
  createdAt: string;
}

interface RoomLobbyProps {
  onJoinRoom: (room: Room) => void;
}

export default function RoomLobby({ onJoinRoom }: RoomLobbyProps) {
  const { address } = useAccount();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'mini_chat' | 'stage'>('all');
  const [newRoom, setNewRoom] = useState({
    name: '',
    description: '',
    type: 'mini_chat' as 'mini_chat' | 'stage',
    maxParticipants: 10
  });

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [filter]);

  const fetchRooms = async () => {
    try {
      const url = filter === 'all' 
        ? `${process.env.NEXT_PUBLIC_API_URL}/rooms`
        : `${process.env.NEXT_PUBLIC_API_URL}/rooms?type=${filter}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setRooms(data.rooms);
      }
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRoom = async () => {
    if (!address) {
      alert('Please connect your wallet first');
      return;
    }

    if (!newRoom.name.trim()) {
      alert('Please enter a room name');
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newRoom,
          hostWalletAddress: address
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setShowCreateModal(false);
        setNewRoom({
          name: '',
          description: '',
          type: 'mini_chat',
          maxParticipants: 10
        });
        fetchRooms();
        // Auto-join the created room
        onJoinRoom(data.room);
      } else {
        alert('Failed to create room');
      }
    } catch (error) {
      console.error('Failed to create room:', error);
      alert('Failed to create room');
    }
  };

  const getRoomTypeIcon = (type: string) => {
    return type === 'mini_chat' ? '💬' : '🎤';
  };

  const getRoomTypeColor = (type: string) => {
    return type === 'mini_chat' 
      ? 'bg-blue-500 text-blue-100' 
      : 'bg-purple-500 text-purple-100';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">🎮 Voice RPG Lobby</h1>
          <p className="text-gray-600">Join voice rooms and embark on social quests!</p>
        </div>
        
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold flex items-center gap-2"
        >
          ➕ Create Room
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'all', label: 'All Rooms', icon: '🏠' },
          { key: 'mini_chat', label: 'Mini Chats', icon: '💬' },
          { key: 'stage', label: 'Stages', icon: '🎤' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === tab.key
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Rooms Grid */}
      {rooms.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🏜️</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No active rooms</h3>
          <p className="text-gray-500">Be the first to create a room and start the adventure!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-shadow overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`p-2 rounded-lg ${getRoomTypeColor(room.type)}`}>
                      {getRoomTypeIcon(room.type)}
                    </span>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{room.name}</h3>
                      <span className="text-xs text-gray-500 capitalize">
                        {room.type.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <span>👥</span>
                    <span>{room.currentParticipants}/{room.maxParticipants}</span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {room.description || 'Join the conversation!'}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span>Host: {room.host?.username || 'System'}</span>
                  <span>{new Date(room.createdAt).toLocaleDateString()}</span>
                </div>

                <button
                  onClick={() => onJoinRoom(room)}
                  disabled={(room.currentParticipants || 0) >= room.maxParticipants}
                  className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
                    (room.currentParticipants || 0) >= room.maxParticipants
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : room.type === 'mini_chat'
                      ? 'bg-blue-500 hover:bg-blue-600 text-white'
                      : 'bg-purple-500 hover:bg-purple-600 text-white'
                  }`}
                >
                  {(room.currentParticipants || 0) >= room.maxParticipants 
                    ? '🔒 Room Full' 
                    : `🚀 Join ${room.type === 'mini_chat' ? 'Chat' : 'Stage'}`
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Create New Room</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Name *
                </label>
                <input
                  type="text"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom({...newRoom, name: e.target.value})}
                  placeholder="Enter room name..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newRoom.description}
                  onChange={(e) => setNewRoom({...newRoom, description: e.target.value})}
                  placeholder="What's this room about?"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Type
                </label>
                <select
                  value={newRoom.type}
                  onChange={(e) => {
                    const type = e.target.value as 'mini_chat' | 'stage' | 'tavern' | 'wilderness' | 'castle';
                    setNewRoom({
                      ...newRoom, 
                      type,
                      maxParticipants: type === 'mini_chat' ? 10 : type === 'stage' ? 100 : 20,
                      world: ['tavern', 'wilderness', 'castle'].includes(type) ? type : 'tavern'
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="mini_chat">💬 Mini Chat (up to 10)</option>
                  <option value="stage">🎤 Stage (up to 100)</option>
                  <option value="tavern">🍺 RPG Tavern (up to 20)</option>
                  <option value="wilderness">🌲 RPG Wilderness (up to 20)</option>
                  <option value="castle">🏰 RPG Castle (up to 20)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Participants
                </label>
                <input
                  type="number"
                  value={newRoom.maxParticipants}
                  onChange={(e) => setNewRoom({...newRoom, maxParticipants: parseInt(e.target.value)})}
                  min={2}
                  max={newRoom.type === 'mini_chat' ? 10 : newRoom.type === 'stage' ? 100 : 20}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createRoom}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Create Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}