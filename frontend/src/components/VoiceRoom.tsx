'use client';

import { useState, useEffect, useRef } from 'react';
import { useAccount } from 'wagmi';
import io, { Socket } from 'socket.io-client';

interface Participant {
  id: string;
  username: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface Room {
  id: string;
  name: string;
  description: string;
  type: 'mini_chat' | 'stage';
  currentParticipants: number;
  maxParticipants: number;
}

interface VoiceRoomProps {
  room: Room;
  onLeave: () => void;
}

export default function VoiceRoom({ room, onLeave }: VoiceRoomProps) {
  const { address } = useAccount();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [voiceFilter, setVoiceFilter] = useState<'none' | 'pitch_up' | 'pitch_down' | 'robot' | 'chipmunk'>('none');
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    if (!address) return;

    // Connect to socket
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      
      // Join room
      newSocket.emit('join_room', {
        roomId: room.id,
        userInfo: {
          walletAddress: address,
          username: `User_${address.slice(0, 8)}`
        }
      });
    });

    newSocket.on('joined_room', (data) => {
      setParticipants(data.participants);
    });

    newSocket.on('user_joined', (data) => {
      setParticipants(data.participants);
    });

    newSocket.on('user_left', (data) => {
      setParticipants(prev => prev.filter(p => p.id !== data.userId));
    });

    newSocket.on('user_mute_changed', (data) => {
      setParticipants(prev =>
        prev.map(p =>
          p.id === data.userId ? { ...p, isMuted: data.isMuted } : p
        )
      );
    });

    newSocket.on('speaking_status_changed', (data) => {
      setParticipants(prev =>
        prev.map(p =>
          p.id === data.userId ? { ...p, isSpeaking: data.isSpeaking } : p
        )
      );
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      alert(error.message);
    });

    return () => {
      if (newSocket) {
        newSocket.emit('leave_room', { roomId: room.id });
        newSocket.disconnect();
      }
    };
  }, [address, room.id]);

  useEffect(() => {
    // Set up audio stream
    const setupAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 48000,
          }
        });

        setAudioStream(stream);

        // Set up audio analysis for speaking detection
        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();
        const microphone = audioContext.createMediaStreamSource(stream);

        analyser.fftSize = 256;
        microphone.connect(analyser);

        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
        microphoneRef.current = microphone;

        // Start monitoring audio levels
        monitorSpeaking();

      } catch (error) {
        console.error('Failed to get audio stream:', error);
        alert('Failed to access microphone. Please allow microphone access.');
      }
    };

    setupAudio();

    return () => {
      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const monitorSpeaking = () => {
    if (!analyserRef.current || !socket) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    let isSpeaking = false;

    const checkAudioLevel = () => {
      if (!analyserRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;
      
      const newIsSpeaking = average > 30 && !isMuted; // Threshold for speaking

      if (newIsSpeaking !== isSpeaking) {
        isSpeaking = newIsSpeaking;
        socket.emit('speaking_status', { isSpeaking: newIsSpeaking });
      }

      if (socket.connected) {
        requestAnimationFrame(checkAudioLevel);
      }
    };

    checkAudioLevel();
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);

    if (audioStream) {
      audioStream.getAudioTracks().forEach(track => {
        track.enabled = !newMutedState;
      });
    }

    if (socket) {
      socket.emit('toggle_mute', { isMuted: newMutedState });
    }
  };

  const toggleDeafen = () => {
    setIsDeafened(!isDeafened);
    // In a real implementation, you would mute all incoming audio here
  };

  const leaveRoom = () => {
    if (socket) {
      socket.emit('leave_room', { roomId: room.id });
    }
    onLeave();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 p-4 border-b border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">{room.name}</h2>
            <p className="text-gray-400 text-sm">{room.description}</p>
            <span className="text-xs text-green-400">
              {participants.length} / {room.maxParticipants} participants
            </span>
          </div>
          <button
            onClick={leaveRoom}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Leave Room
          </button>
        </div>
      </div>

      {/* Participants */}
      <div className="flex-1 p-4 overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">
          Participants ({participants.length})
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {participants.map((participant) => (
            <div
              key={participant.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                participant.isSpeaking
                  ? 'border-green-500 bg-green-900/20'
                  : 'border-gray-600 bg-gray-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">
                  {participant.username}
                </span>
                <div className="flex gap-1">
                  {participant.isMuted && (
                    <span className="text-red-400 text-xs">🔇</span>
                  )}
                  {participant.isSpeaking && (
                    <span className="text-green-400 text-xs animate-pulse">🎤</span>
                  )}
                </div>
              </div>
              
              {/* Voice visualization */}
              <div className="mt-2 h-2 bg-gray-700 rounded">
                <div
                  className={`h-full rounded transition-all duration-100 ${
                    participant.isSpeaking
                      ? 'bg-green-500 animate-pulse'
                      : 'bg-gray-600'
                  }`}
                  style={{
                    width: participant.isSpeaking ? '100%' : '0%'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-4 border-t border-gray-700">
        {/* Voice Filter Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Voice Filter
          </label>
          <select
            value={voiceFilter}
            onChange={(e) => setVoiceFilter(e.target.value as any)}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="none">🎤 Original Voice</option>
            <option value="pitch_up">🔊 Helium</option>
            <option value="pitch_down">🔉 Deep Voice</option>
            <option value="robot">🤖 Robot</option>
            <option value="chipmunk">🐿️ Chipmunk</option>
          </select>
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors ${
              isMuted
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🎤'}
          </button>

          <button
            onClick={toggleDeafen}
            className={`p-3 rounded-full transition-colors ${
              isDeafened
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title={isDeafened ? 'Undeafen' : 'Deafen'}
          >
            {isDeafened ? '🔊' : '🔉'}
          </button>

          {room.type === 'stage' && (
            <button
              onClick={() => socket?.emit('request_speaker', { roomId: room.id })}
              className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 transition-colors"
              title="Request to Speak"
            >
              ✋
            </button>
          )}

          <button
            onClick={() => {
              // Quick TTS demo
              const demoText = `Welcome to ${room.name}! This is a voice filter demo using ElevenLabs technology.`;
              // In production, this would call the ElevenLabs API
              console.log('Demo TTS:', demoText, 'Filter:', voiceFilter);
            }}
            className="p-3 rounded-full bg-green-600 hover:bg-green-700 transition-colors"
            title="TTS Demo"
          >
            🎭
          </button>
        </div>
        
        <div className="text-center mt-2">
          <span className={`text-xs ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
            {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
        </div>
      </div>
    </div>
  );
}