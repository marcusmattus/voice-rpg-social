import { useState, useRef } from 'react';

interface ElevenLabsConfig {
  apiBaseUrl?: string; // e.g., http://localhost:3000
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

  const getApiBase = (config?: ElevenLabsConfig) => {
    return (
      config?.apiBaseUrl ||
      (import.meta as any)?.env?.VITE_API_BASE_URL ||
      'http://localhost:3000'
    );
  };

  const getVoices = async (config?: ElevenLabsConfig) => {
    const apiBase = getApiBase(config);
    const response = await fetch(`${apiBase}/elevenlabs/voices`);
    if (!response.ok) throw new Error('Failed to fetch voices');
    return (await response.json()) as { success: boolean; voices: any[]; presets: Record<string, string> };
  };

  const generateSpeech = async (
    text: string,
    voiceId: string = 'pNInz6obpgDQGcFmaJgB', // Default Adam voice
    config?: ElevenLabsConfig,
    voiceSettings?: Partial<VoiceSettings>
  ) => {
    setIsGenerating(true);

    try {
      const apiBase = getApiBase(config);

      const body = {
        text,
        voice_id: voiceId,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: voiceSettings?.stability ?? 0.6,
          similarity_boost: voiceSettings?.similarity_boost ?? 0.8,
          style: voiceSettings?.style ?? 0.2,
          use_speaker_boost: voiceSettings?.use_speaker_boost ?? true,
        },
      };

      const response = await fetch(`${apiBase}/elevenlabs/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`TTS failed: ${response.status} ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      return url;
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

  const cloneVoice = async (audioBlob: Blob, name: string, config?: ElevenLabsConfig) => {
    setIsGenerating(true);

    try {
      const apiBase = getApiBase(config);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', 'Cloned via frontend-mvp');
      formData.append('labels', JSON.stringify({ project: 'voice-rpg-social' }));
      formData.append('files', audioBlob, `${name}.wav`);

      const response = await fetch(`${apiBase}/elevenlabs/clone-voice`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Clone failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.voice_id as string;
    } catch (error) {
      console.error('Voice cloning failed:', error);
      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    getVoices,
    generateSpeech,
    playAudio,
    stopAudio,
    cloneVoice,
    isGenerating,
    audioUrl,
  };
}