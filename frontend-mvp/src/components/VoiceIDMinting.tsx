import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { usePrivy } from '@privy-io/react-auth';
import { useVoiceID } from '@/hooks/useVoiceID';

interface VoiceIDMintingProps {
  onVoiceIDCreated: (voiceId: string) => void;
  onSkip: () => void;
}

export default function VoiceIDMinting({ onVoiceIDCreated, onSkip }: VoiceIDMintingProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [step, setStep] = useState<'record' | 'confirm' | 'mint'>('record');
  const { user } = usePrivy();
  const { enroll } = useVoiceID();

  const PASSPHRASE = 'I am the voice of the digital realm';

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        setStep('confirm');
        stream.getTracks().forEach(track => track.stop());
      };

      setIsRecording(true);
      mediaRecorder.start();

      // Auto-stop after 5 seconds
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
          setIsRecording(false);
        }
      }, 5000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Microphone access required for VoiceID creation');
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
  };

  const confirmVoiceID = async () => {
    if (!audioBlob) return;

    setIsProcessing(true);
    setStep('mint');

    try {
      const walletAddress = user?.wallet?.address;
      if (!walletAddress) {
        throw new Error('Wallet not connected');
      }

      // Use three samples (duplicate for now) as required by API
      const recordings = [audioBlob, audioBlob, audioBlob];

      const result = await enroll(walletAddress, recordings, PASSPHRASE);

      // Persist the returned voiceId
      localStorage.setItem('voiceRPG_voiceId', result.voiceId);

      onVoiceIDCreated(result.voiceId);
    } catch (error) {
      console.error('VoiceID creation failed:', error);
      setStep('record');
    } finally {
      setIsProcessing(false);
    }
  };

  const retryRecording = () => {
    setAudioBlob(null);
    setStep('record');
  };

  return (
    <div className="min-h-screen bg-[#0B1021] flex items-center justify-center p-4">
      <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-8 max-w-lg text-center pixel-font">
        
        {step === 'record' && (
          <>
            <div className="text-4xl mb-4">🎤</div>
            <h2 className="text-[#F9CA24] text-xl mb-4">Create Your VoiceID</h2>
            <p className="text-[#E6E6E6] text-sm mb-6 leading-relaxed">
              Speak the passphrase below to create your unique VoiceID NFT. 
              This will be your identity in the Voice Realm.
            </p>
            
            <div className="bg-[#0B1021] border border-[#00D1B2] p-4 mb-6">
              <div className="text-[#00D1B2] text-xs mb-2">Passphrase:</div>
              <div className="text-[#E6E6E6] text-lg font-bold">
                "{PASSPHRASE}"
              </div>
            </div>

            <div className="space-y-4">
              <Button
                onClick={startRecording}
                disabled={isRecording}
                className={`w-full pixel-font text-lg py-6 ${
                  isRecording 
                    ? 'bg-[#FF4757] hover:bg-[#FF4757]/80 animate-pulse' 
                    : 'bg-[#00D1B2] hover:bg-[#00D1B2]/80'
                } text-white`}
              >
                {isRecording ? '🔴 Recording... (5s)' : '🎤 Start Recording'}
              </Button>

              <Button
                onClick={onSkip}
                variant="outline"
                className="w-full pixel-font border-[#6C5CE7] text-[#6C5CE7]"
              >
                Skip for Now
              </Button>
            </div>
          </>
        )}

        {step === 'confirm' && audioBlob && (
          <>
            <div className="text-4xl mb-4">✅</div>
            <h2 className="text-[#F9CA24] text-xl mb-4">Voice Recorded!</h2>
            <p className="text-[#E6E6E6] text-sm mb-6">
              Your voice sample has been captured. Ready to mint your VoiceID NFT?
            </p>

            <div className="bg-[#0B1021] border border-[#F9CA24] p-4 mb-6">
              <div className="text-[#F9CA24] text-xs mb-2">Voice Sample:</div>
              <audio 
                controls 
                src={URL.createObjectURL(audioBlob)}
                className="w-full"
              />
            </div>

            <div className="space-y-3">
              <Button
                onClick={confirmVoiceID}
                className="w-full pixel-font bg-[#2ED573] hover:bg-[#2ED573]/80 text-white"
              >
                🔗 Mint VoiceID NFT
              </Button>
              
              <Button
                onClick={retryRecording}
                variant="outline"
                className="w-full pixel-font border-[#6C5CE7] text-[#6C5CE7]"
              >
                🔄 Record Again
              </Button>
            </div>
          </>
        )}

        {step === 'mint' && (
          <>
            <div className="text-4xl mb-4">⚡</div>
            <h2 className="text-[#F9CA24] text-xl mb-4">Minting VoiceID...</h2>
            <p className="text-[#E6E6E6] text-sm mb-6">
              Creating your soulbound VoiceID NFT on Base Sepolia testnet...
            </p>

            <div className="bg-[#0B1021] border border-[#6C5CE7] p-6 mb-6">
              <div className="w-16 h-16 border-4 border-[#6C5CE7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <div className="text-[#E6E6E6] text-xs space-y-2">
                <div>🎵 Processing voice embedding...</div>
                <div>🔗 Deploying to blockchain...</div>
                <div>🎨 Generating NFT metadata...</div>
              </div>
            </div>

            <div className="text-xs text-[#E6E6E6]/70">
              This may take a few moments...
            </div>
          </>
        )}
      </div>
    </div>
  );
}