'use client';

import { useState, useRef, useCallback } from 'react';
import { useAccount } from 'wagmi';

interface VoiceEnrollmentProps {
  onEnrollmentComplete: (voiceId: string) => void;
}

export default function VoiceEnrollment({ onEnrollmentComplete }: VoiceEnrollmentProps) {
  const { address } = useAccount();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingStep, setRecordingStep] = useState(0);
  const [recordings, setRecordings] = useState<Blob[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const passphrase = "The quick brown fox jumps over the lazy dog";

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        setRecordings(prev => [...prev, audioBlob]);
        setRecordingStep(prev => prev + 1);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000);
      setIsRecording(true);

      // Auto-stop after 5 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          stopRecording();
        }
      }, 5000);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to access microphone. Please allow microphone access and try again.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, []);

  const processVoiceEnrollment = async () => {
    if (recordings.length < 3) {
      alert('Please complete all 3 recordings first.');
      return;
    }

    if (!address) {
      alert('Please connect your wallet first.');
      return;
    }

    setIsProcessing(true);

    try {
      // Convert recordings to base64 for upload
      const recordingPromises = recordings.map(async (recording, index) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(recording);
        });
      });

      const base64Recordings = await Promise.all(recordingPromises);

      // Call backend API to process voice enrollment
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/voice/enroll`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: address,
          recordings: base64Recordings,
          passphrase
        }),
      });

      if (response.ok) {
        const result = await response.json();
        onEnrollmentComplete(result.voiceId);
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Voice enrollment failed');
      }
    } catch (error) {
      console.error('Voice enrollment error:', error);
      alert('Voice enrollment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetEnrollment = () => {
    setRecordings([]);
    setRecordingStep(0);
    setIsRecording(false);
    setIsProcessing(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Voice Identity Enrollment
      </h2>

      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">Instructions:</h3>
        <p className="text-blue-700 mb-2">
          You need to record the following passphrase 3 times clearly:
        </p>
        <p className="font-mono text-lg text-center py-2 bg-blue-100 rounded">
          "{passphrase}"
        </p>
      </div>

      <div className="mb-6">
        <div className="flex justify-center items-center gap-4 mb-4">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                step <= recordingStep
                  ? 'bg-green-500'
                  : step === recordingStep + 1
                  ? 'bg-blue-500'
                  : 'bg-gray-300'
              }`}
            >
              {step}
            </div>
          ))}
        </div>

        <div className="text-center">
          <p className="text-gray-600 mb-4">
            Recording {recordingStep + 1} of 3
            {recordingStep >= 3 && ' (Complete!)'}
          </p>

          {recordingStep < 3 && (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              className={`px-8 py-4 rounded-full text-white font-semibold text-lg transition-all ${
                isRecording
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isRecording ? '⏹ Stop Recording' : '🎤 Start Recording'}
            </button>
          )}
        </div>
      </div>

      {recordingStep >= 3 && (
        <div className="text-center">
          <button
            onClick={processVoiceEnrollment}
            disabled={isProcessing}
            className="px-8 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold mr-4"
          >
            {isProcessing ? '🔄 Processing...' : '✅ Complete Enrollment'}
          </button>
          
          <button
            onClick={resetEnrollment}
            disabled={isProcessing}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            🔄 Start Over
          </button>
        </div>
      )}

      {isRecording && (
        <div className="mt-4 text-center">
          <div className="inline-block w-4 h-4 bg-red-500 rounded-full animate-pulse mr-2"></div>
          <span className="text-red-600 font-medium">Recording in progress...</span>
        </div>
      )}
    </div>
  );
}