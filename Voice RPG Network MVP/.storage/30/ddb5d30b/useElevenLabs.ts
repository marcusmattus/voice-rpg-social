import { useState, useRef } from 'react';

interface ElevenLabsConfig {
  apiKey?: string;
  voiceId?: string;
}

interface VoiceSettings {
  stability: number;
  similarity_boost: number;
  style: number;
  use_speaker_boost: boolean;
}

export function useElevenLabs() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const generateSpeech = async (
    text: string, 
    voiceId: string = 'pNInz6obpgDQGcFmaJgB', // Default Adam voice
    config?: ElevenLabsConfig
  ) => {
    setIsGenerating(true);
    
    try {
      // For demo purposes, we'll simulate ElevenLabs TTS
      // In production, you'd use the actual ElevenLabs API
      const mockAudioGeneration = new Promise<string>((resolve) => {
        setTimeout(() => {
          // Create a simple beep sound as placeholder
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
          oscillator.type = 'sine';
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 1);
          
          // Return a data URL for the generated audio
          resolve('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBTuR2O/PdSMFKXfH8N+QQAoUXrTp66hVFApGn+DyvmwhBT');
        }, 1000);
      });

      const audioDataUrl = await mockAudioGeneration;
      setAudioUrl(audioDataUrl);
      
      return audioDataUrl;
    } catch (error) {
      console.error('Speech generation failed:', error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  const playAudio = (url?: string) => {
    const audioSrc = url || audioUrl;
    if (!audioSrc) return;

    if (audioRef.current) {
      audioRef.current.pause();
    }

    audioRef.current = new Audio(audioSrc);
    audioRef.current.play().catch(console.error);
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const cloneVoice = async (audioBlob: Blob, name: string) => {
    setIsGenerating(true);
    
    try {
      // Simulate voice cloning process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Return mock voice ID
      const voiceId = `cloned_${name}_${Date.now()}`;
      return voiceId;
    } catch (error) {
      console.error('Voice cloning failed:', error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateSpeech,
    playAudio,
    stopAudio,
    cloneVoice,
    isGenerating,
    audioUrl
  };
}