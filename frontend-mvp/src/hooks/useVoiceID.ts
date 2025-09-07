import { useState } from 'react';

interface VoiceIdConfig {
  apiBaseUrl?: string; // e.g., http://localhost:3000
}

interface EnrollResponse {
  success: boolean;
  voiceId: string;
  tokenId: string;
  message: string;
}

interface VerifyResponse {
  success: boolean;
  confidence: number;
  message: string;
}

export function useVoiceID() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getApiBase = (config?: VoiceIdConfig) => {
    return (
      config?.apiBaseUrl ||
      (import.meta as any)?.env?.VITE_API_BASE_URL ||
      'http://localhost:3000'
    );
  };

  const blobToBase64 = (blob: Blob) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1] || '');
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const enroll = async (
    walletAddress: string,
    recordings: Blob[],
    passphrase: string,
    config?: VoiceIdConfig
  ): Promise<EnrollResponse> => {
    setLoading(true);
    setError(null);

    try {
      const apiBase = getApiBase(config);
      const base64Recordings = await Promise.all(recordings.map(blobToBase64));

      const response = await fetch(`${apiBase}/voice/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress, recordings: base64Recordings, passphrase }),
      });

      if (!response.ok) {
        throw new Error(`Enroll failed: ${response.status} ${response.statusText}`);
      }

      return (await response.json()) as EnrollResponse;
    } catch (e: any) {
      setError(e?.message || 'Enroll failed');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const verify = async (
    walletAddress: string,
    recording: Blob,
    passphrase: string,
    config?: VoiceIdConfig
  ): Promise<VerifyResponse> => {
    setLoading(true);
    setError(null);

    try {
      const apiBase = getApiBase(config);
      const base64 = await blobToBase64(recording);

      const response = await fetch(`${apiBase}/voice/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress, recording: base64, passphrase }),
      });

      if (!response.ok) {
        throw new Error(`Verify failed: ${response.status} ${response.statusText}`);
      }

      return (await response.json()) as VerifyResponse;
    } catch (e: any) {
      setError(e?.message || 'Verify failed');
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return { enroll, verify, loading, error };
}
