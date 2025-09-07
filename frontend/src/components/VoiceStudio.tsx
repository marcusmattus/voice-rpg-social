'use client';

import { useState, useRef } from 'react';
import { useAccount } from 'wagmi';

interface Voice {
  voice_id: string;
  name: string;
  description: string;
  category: string;
}

export default function VoiceStudio() {
  const { address } = useAccount();
  const [voices, setVoices] = useState<Voice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [isCloning, setIsCloning] = useState(false);
  const [cloneFiles, setCloneFiles] = useState<File[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const audioRef = useRef<HTMLAudioElement>(null);

  // Load available voices on component mount
  const loadVoices = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/elevenlabs/voices`);
      const data = await response.json();
      
      if (data.success) {
        setVoices(data.voices);
        if (data.voices.length > 0) {
          setSelectedVoice(data.voices[0].voice_id);
        }
      }
    } catch (error) {
      console.error('Failed to load voices:', error);
    }
  };

  // Generate speech from text
  const generateSpeech = async () => {
    if (!inputText.trim() || !selectedVoice) {
      alert('Please enter text and select a voice');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/elevenlabs/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          voice_id: selectedVoice,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0,
            use_speaker_boost: true,
          },
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
      } else {
        alert('Failed to generate speech');
      }
    } catch (error) {
      console.error('Speech generation error:', error);
      alert('Speech generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate agent speech for interactive demo
  const generateAgentSpeech = async (agentType: 'concierge' | 'quest_master', message: string) => {
    setIsGenerating(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/anam/interactive-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userMessage: message,
          agentType: agentType,
          context: { user: address }
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Convert base64 audio to playable format
        const audioData = `data:audio/mpeg;base64,${data.audioResponse}`;
        setAudioUrl(audioData);
        
        // Also show the text response
        setInputText(data.textResponse);
      } else {
        alert('Failed to generate agent speech');
      }
    } catch (error) {
      console.error('Agent speech error:', error);
      alert('Agent speech generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle voice cloning file selection
  const handleCloneFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length < 3) {
      alert('Please select at least 3 audio files for voice cloning');
      return;
    }
    setCloneFiles(files);
  };

  // Clone user voice
  const cloneVoice = async () => {
    if (!address || cloneFiles.length < 3) {
      alert('Please connect wallet and select at least 3 audio files');
      return;
    }

    setIsCloning(true);

    try {
      const formData = new FormData();
      formData.append('userName', address);
      formData.append('description', `Voice clone for ${address}`);
      
      cloneFiles.forEach((file) => {
        formData.append('audioSamples', file);
      });

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/anam/clone-user-voice`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`Voice cloned successfully! Voice ID: ${data.voiceId}`);
        setCloneFiles([]);
        loadVoices(); // Refresh voice list
      } else {
        alert('Failed to clone voice: ' + data.error);
      }
    } catch (error) {
      console.error('Voice cloning error:', error);
      alert('Voice cloning failed');
    } finally {
      setIsCloning(false);
    }
  };

  const voiceFilters = [
    { id: 'none', name: 'Original', description: 'No filter applied' },
    { id: 'pitch_up', name: 'Helium', description: 'Higher pitch voice' },
    { id: 'pitch_down', name: 'Deep Voice', description: 'Lower pitch voice' },
    { id: 'robot', name: 'Robot', description: 'Mechanical voice effect' },
    { id: 'chipmunk', name: 'Chipmunk', description: 'Super high pitch' },
  ];

  const agentQuickActions = [
    {
      type: 'concierge' as const,
      name: '🎭 Concierge',
      messages: [
        'Tell me about VoiceRPG',
        'How do I enroll my voice?',
        'What are voice rooms?'
      ]
    },
    {
      type: 'quest_master' as const,
      name: '🧙‍♂️ Quest Master',
      messages: [
        'What quests are available?',
        'How do I earn XP?',
        'Tell me about rewards'
      ]
    }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h1 className="text-3xl font-bold mb-6 text-center">🎤 Voice Studio</h1>
        <p className="text-gray-600 text-center mb-8">
          Create, customize, and experiment with AI-powered voices using ElevenLabs
        </p>

        {/* Voice Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Voice
          </label>
          <div className="flex gap-2">
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Choose a voice...</option>
              {voices.map((voice) => (
                <option key={voice.voice_id} value={voice.voice_id}>
                  {voice.name} - {voice.description}
                </option>
              ))}
            </select>
            <button
              onClick={loadVoices}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Text Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text to Speak
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter the text you want to convert to speech..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            rows={4}
          />
        </div>

        {/* Voice Filters */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Voice Filter
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {voiceFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`p-3 rounded-lg border text-sm transition-colors ${
                  selectedFilter === filter.id
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="font-medium">{filter.name}</div>
                <div className="text-xs text-gray-500">{filter.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={generateSpeech}
            disabled={isGenerating || !inputText.trim() || !selectedVoice}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
          >
            {isGenerating ? '🔄 Generating...' : '🎤 Generate Speech'}
          </button>
        </div>

        {/* Audio Player */}
        {audioUrl && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-3">Generated Audio</h3>
            <audio
              ref={audioRef}
              src={audioUrl}
              controls
              className="w-full"
            >
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {/* Agent Quick Actions */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">🤖 AI Agent Demos</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {agentQuickActions.map((agent) => (
              <div key={agent.type} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold mb-3">{agent.name}</h4>
                <div className="space-y-2">
                  {agent.messages.map((message, index) => (
                    <button
                      key={index}
                      onClick={() => generateAgentSpeech(agent.type, message)}
                      disabled={isGenerating}
                      className="w-full px-3 py-2 text-left bg-gray-100 hover:bg-gray-200 rounded text-sm transition-colors disabled:opacity-50"
                    >
                      "{message}"
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Voice Cloning Section */}
        <div className="border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">🎭 Voice Cloning</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Audio Samples (3+ files required)
              </label>
              <input
                type="file"
                accept="audio/*"
                multiple
                onChange={handleCloneFiles}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Select at least 3 clear audio samples (10-30 seconds each) for best results
              </p>
            </div>

            {cloneFiles.length > 0 && (
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700">
                  ✅ {cloneFiles.length} files selected for cloning
                </p>
                <ul className="text-xs text-green-600 mt-1">
                  {cloneFiles.map((file, index) => (
                    <li key={index}>{file.name}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={cloneVoice}
              disabled={isCloning || cloneFiles.length < 3}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors"
            >
              {isCloning ? '🔄 Cloning Voice...' : '🎭 Clone My Voice'}
            </button>
          </div>
        </div>

        {/* Usage Tips */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">💡 Voice Studio Tips</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Try different voices to find the perfect match for your content</li>
            <li>• Experiment with voice filters for fun effects</li>
            <li>• Test AI agent responses with different questions</li>
            <li>• Clone your voice for personalized agent interactions</li>
            <li>• Use clear, well-recorded audio for best cloning results</li>
          </ul>
        </div>
      </div>
    </div>
  );
}