import { useEffect, useState } from 'react';

export interface ContractsInfo {
  VoiceID721: string;
  GamiXPBridge: string;
  network: string;
}

export function useContracts(apiBaseUrl?: string) {
  const [contracts, setContracts] = useState<ContractsInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const base = apiBaseUrl || (import.meta as any)?.env?.VITE_API_BASE_URL || 'http://localhost:3000';

    setLoading(true);
    fetch(`${base}/contracts`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Contracts failed: ${r.status}`);
        return r.json();
      })
      .then((data) => setContracts(data))
      .catch((e) => setError(e?.message || 'Failed to load contracts'))
      .finally(() => setLoading(false));
  }, [apiBaseUrl]);

  return { contracts, loading, error };
}
