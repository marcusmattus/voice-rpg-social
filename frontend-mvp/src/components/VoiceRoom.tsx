import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useRoomSocket } from '@/hooks/useRoomSocket';

interface VoiceRoomProps {
  roomId: string;
  onExit: () => void;
  onQuestComplete: (questId: string, xpReward: number) => void;
}

interface Participant {
  id: string;
  name: string;
  isSpeaking: boolean;
  isHost: boolean;
}

export default function VoiceRoom({ roomId, onExit, onQuestComplete }: VoiceRoomProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [timeInRoom, setTimeInRoom] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timeRef = useRef<NodeJS.Timeout>();

  const username = 'You';
  const walletAddress = 'guest';

  const { connected, participants: socketParticipants, setMuted, setSpeaking } = useRoomSocket({
    roomId,
    userInfo: { walletAddress, username },
  });

  const roomTypes = {
    stage_1: { name: 'Main Stage', type: 'stage', icon: '🎤' },
    stage_2: { name: 'Open Mic', type: 'stage', icon: '🎤' },
    mini_1: { name: 'Chat Plaza', type: 'miniChat', icon: '💬' }
  };

  const currentRoom = roomTypes[roomId as keyof typeof roomTypes] || roomTypes.stage_1;

  useEffect(() => {
    // Start room timer when connected
    if (connected && !timeRef.current) {
      timeRef.current = setInterval(() => {
        setTimeInRoom(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timeRef.current) {
        clearInterval(timeRef.current);
        timeRef.current = undefined;
      }
    };
  }, [connected]);

  useEffect(() => {
    // Map socket participants to UI participants
    setParticipants(
      socketParticipants.map(p => ({
        id: p.id,
        name: p.username,
        isSpeaking: p.isSpeaking,
        isHost: false,
      }))
    );
  }, [socketParticipants]);

  useEffect(() => {
    // Complete voice time quest
    if (timeInRoom >= 30) {
      onQuestComplete('voice_time', 50);
    }
  }, [timeInRoom, onQuestComplete]);

  useEffect(() => {
    // Complete first portal quest
    onQuestComplete('first_portal', 25);
  }, [onQuestComplete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setIsSpeaking(true);
        setSpeaking(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setIsSpeaking(false);
        setSpeaking(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [setSpeaking]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!connected) {
    return (
      <div className="min-h-screen bg-[#0B1021] flex items-center justify-center">
        <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-8 pixel-font text-center">
          <div className="text-[#F9CA24] text-lg mb-4">Connecting to {currentRoom.name}...</div>
          <div className="w-8 h-8 border-2 border-[#6C5CE7] border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1021] text-[#E6E6E6] p-6">
      {/* Room Header */}
      <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-2xl">{currentRoom.icon}</div>
            <div>
              <h1 className="pixel-font text-[#F9CA24] text-xl">{currentRoom.name}</h1>
              <p className="text-sm text-[#E6E6E6]">
                {currentRoom.type === 'stage' ? 'Stage Room' : 'Mini Chat'} • {participants.length} participants
              </p>
            </div>
          </div>
          <div className="pixel-font text-[#00D1B2] text-sm">
            Time: {formatTime(timeInRoom)}
          </div>
        </div>
      </div>

      {/* Participants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {participants.map(participant => (
          <div 
            key={participant.id}
            className={`bg-[#151A33] border-2 p-4 rounded-lg transition-all ${
              participant.isSpeaking 
                ? 'border-[#00D1B2] shadow-lg shadow-[#00D1B2]/20' 
                : 'border-[#6C5CE7]'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg ${
                participant.isHost ? 'bg-[#F9CA24]' : 'bg-[#6C5CE7]'
              }`}>
                {participant.isHost ? '👑' : '👤'}
              </div>
              <div>
                <div className="pixel-font text-[#E6E6E6]">{participant.name}</div>
                <div className="text-xs text-[#E6E6E6]/70">
                  {participant.isHost ? 'Host' : 'Participant'}
                </div>
              </div>
              {participant.isSpeaking && (
                <div className="ml-auto">
                  <div className="w-3 h-3 bg-[#00D1B2] rounded-full animate-pulse"></div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Voice Controls */}
      <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-6">
        <div className="flex items-center justify-center space-x-6">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            onClick={() => {
              const next = !isMuted;
              setIsMuted(next);
              setMuted(next);
            }}
            className="pixel-font"
          >
            {isMuted ? '🔇 Unmute' : '🔊 Mute'}
          </Button>

          <div className={`px-6 py-3 border-2 rounded-lg pixel-font ${
            isSpeaking 
              ? 'border-[#00D1B2] bg-[#00D1B2]/20 text-[#00D1B2]' 
              : 'border-[#6C5CE7] bg-[#6C5CE7]/20 text-[#E6E6E6]'
          }`}>
            {isSpeaking ? '🎤 Speaking...' : 'Hold SPACE to talk'}
          </div>

          <Button
            variant="outline"
            onClick={onExit}
            className="pixel-font border-[#FF4757] text-[#FF4757] hover:bg-[#FF4757] hover:text-white"
          >
            🚪 Exit Room
          </Button>
        </div>
      </div>

      {/* Quest Progress */}
      {timeInRoom < 30 && (
        <div className="mt-4 bg-[#151A33] border border-[#F9CA24] p-4">
          <div className="pixel-font text-[#F9CA24] text-sm mb-2">Quest Progress</div>
          <div className="text-xs text-[#E6E6E6] mb-2">
            Voice Explorer: Stay in room for 30 seconds ({timeInRoom}/30)
          </div>
          <div className="w-full h-2 bg-[#0B1021] border border-[#F9CA24]">
            <div 
              className="h-full bg-[#F9CA24] transition-all duration-300"
              style={{ width: `${(timeInRoom / 30) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}