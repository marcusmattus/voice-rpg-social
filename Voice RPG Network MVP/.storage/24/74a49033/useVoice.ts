import { useState, useEffect, useRef } from 'react';

interface VoiceState {
  isConnected: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  participants: Participant[];
  roomId: string | null;
}

interface Participant {
  id: string;
  name: string;
  isSpeaking: boolean;
  isHost: boolean;
}

export function useVoice() {
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isConnected: false,
    isMuted: false,
    isSpeaking: false,
    participants: [],
    roomId: null
  });

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Initialize audio context and microphone access
  const initializeAudio = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      mediaStreamRef.current = stream;

      // Create audio context for voice detection
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      analyserRef.current.fftSize = 256;
      microphoneRef.current.connect(analyserRef.current);

      return true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      return false;
    }
  };

  // Voice activity detection
  const detectVoiceActivity = () => {
    if (!analyserRef.current) return false;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate average volume
    const average = dataArray.reduce((sum, value) => sum + value, 0) / bufferLength;
    
    // Threshold for voice detection (adjust as needed)
    return average > 20;
  };

  // Connect to voice room
  const connectToRoom = async (roomId: string) => {
    const audioInitialized = await initializeAudio();
    if (!audioInitialized) {
      throw new Error('Failed to initialize audio');
    }

    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock participants for demo
    const mockParticipants: Participant[] = [
      { id: 'user', name: 'You', isSpeaking: false, isHost: true },
      { id: 'bot1', name: 'VoiceBot_1', isSpeaking: false, isHost: false },
      { id: 'bot2', name: 'Player_Alpha', isSpeaking: false, isHost: false }
    ];

    setVoiceState(prev => ({
      ...prev,
      isConnected: true,
      roomId,
      participants: mockParticipants
    }));

    // Start voice activity monitoring
    startVoiceMonitoring();
  };

  // Disconnect from voice room
  const disconnectFromRoom = () => {
    // Stop media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setVoiceState({
      isConnected: false,
      isMuted: false,
      isSpeaking: false,
      participants: [],
      roomId: null
    });
  };

  // Toggle mute
  const toggleMute = () => {
    if (mediaStreamRef.current) {
      const audioTracks = mediaStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = voiceState.isMuted;
      });
    }

    setVoiceState(prev => ({
      ...prev,
      isMuted: !prev.isMuted
    }));
  };

  // Start voice activity monitoring
  const startVoiceMonitoring = () => {
    const monitorVoice = () => {
      if (!voiceState.isConnected) return;

      const isSpeaking = detectVoiceActivity();
      
      setVoiceState(prev => {
        if (prev.isSpeaking !== isSpeaking) {
          return {
            ...prev,
            isSpeaking,
            participants: prev.participants.map(p => 
              p.id === 'user' ? { ...p, isSpeaking } : p
            )
          };
        }
        return prev;
      });

      // Simulate other participants speaking randomly
      if (Math.random() < 0.02) { // 2% chance per frame
        setVoiceState(prev => ({
          ...prev,
          participants: prev.participants.map(p => {
            if (p.id !== 'user' && Math.random() < 0.3) {
              return { ...p, isSpeaking: !p.isSpeaking };
            }
            return p;
          })
        }));
      }

      requestAnimationFrame(monitorVoice);
    };

    monitorVoice();
  };

  // Push-to-talk functionality
  const setPushToTalk = (isPressed: boolean) => {
    if (!voiceState.isConnected || voiceState.isMuted) return;

    if (mediaStreamRef.current) {
      const audioTracks = mediaStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = isPressed;
      });
    }

    setVoiceState(prev => ({
      ...prev,
      isSpeaking: isPressed,
      participants: prev.participants.map(p => 
        p.id === 'user' ? { ...p, isSpeaking: isPressed } : p
      )
    }));
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnectFromRoom();
    };
  }, []);

  return {
    voiceState,
    connectToRoom,
    disconnectFromRoom,
    toggleMute,
    setPushToTalk,
    initializeAudio
  };
}