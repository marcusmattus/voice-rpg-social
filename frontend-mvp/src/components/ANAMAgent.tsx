import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useElevenLabs } from '@/hooks/useElevenLabs';

interface ANAMAgentProps {
  playerStats: {
    xp: number;
    level: number;
    completedQuests: string[];
  };
  onQuestAssign?: (questId: string) => void;
  isVisible: boolean;
}

interface DialogueOption {
  id: string;
  text: string;
  response: string;
  action?: () => void;
}

export default function ANAMAgent({ playerStats, onQuestAssign, isVisible }: ANAMAgentProps) {
  const [currentDialogue, setCurrentDialogue] = useState<string>('');
  const [dialogueOptions, setDialogueOptions] = useState<DialogueOption[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState<'greeting' | 'menu' | 'quest' | 'help'>('greeting');
  const [anamVoiceId, setAnamVoiceId] = useState<string | null>(null);
  
  const { generateSpeech, playAudio, isGenerating, getVoices } = useElevenLabs();

  const dialogues = {
    greeting: {
      text: "Welcome to the Voice Realm, traveler! I am ANAM, your AI guide. I'm here to help you navigate this digital world and complete exciting quests.",
      options: [
        { id: 'quests', text: 'Tell me about quests', response: 'quest' },
        { id: 'help', text: 'How do I play?', response: 'help' },
        { id: 'stats', text: 'Check my progress', response: 'menu' }
      ]
    },
    menu: {
      text: `Excellent progress! You're Level ${playerStats.level} with ${playerStats.xp} XP. You've completed ${playerStats.completedQuests.length} quests. What would you like to do next?`,
      options: [
        { id: 'new_quest', text: 'Give me a new quest', response: 'quest' },
        { id: 'help', text: 'Need help', response: 'help' },
        { id: 'goodbye', text: 'Thanks, goodbye!', response: 'greeting' }
      ]
    },
    quest: {
      text: "I have several exciting quests for you! Voice rooms await your exploration, and there are hidden treasures throughout the realm. Which type of adventure interests you?",
      options: [
        { id: 'voice_quest', text: 'Voice room challenges', response: 'menu' },
        { id: 'exploration', text: 'Exploration quests', response: 'menu' },
        { id: 'social', text: 'Social challenges', response: 'menu' }
      ]
    },
    help: {
      text: "Here's how to master the Voice Realm: Use WASD to move around the pixel world. Press E to interact with portals and NPCs. Hold SPACE for push-to-talk in voice rooms. Complete quests to earn XP and level up!",
      options: [
        { id: 'voice_help', text: 'Voice room tips', response: 'menu' },
        { id: 'controls', text: 'More controls', response: 'menu' },
        { id: 'back', text: 'Got it, thanks!', response: 'greeting' }
      ]
    }
  };

  const typeText = async (text: string) => {
    setIsTyping(true);
    setCurrentDialogue('');
    
    // Generate and play speech
    try {
      const audioUrl = await generateSpeech(text, anamVoiceId || undefined);
      playAudio(audioUrl);
    } catch (error) {
      console.error('Speech generation failed:', error);
    }
    
    // Type out text character by character
    for (let i = 0; i <= text.length; i++) {
      setCurrentDialogue(text.slice(0, i));
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    
    setIsTyping(false);
  };

  const handleOptionClick = (option: DialogueOption) => {
    const newState = option.response as keyof typeof dialogues;
    setConversationState(newState);
    
    if (option.action) {
      option.action();
    }
  };

  useEffect(() => {
    // Fetch presets and pick a suitable ANAM voice
    (async () => {
      try {
        const res = await getVoices();
        // Prefer a friendly female voice for ANAM if available
        const preferred = res.presets?.rachel || res.presets?.sarah || res.presets?.charlotte;
        setAnamVoiceId(preferred || null);
      } catch (e) {
        // ignore and use default
      }
    })();
  }, []);

  useEffect(() => {
    if (isVisible) {
      const dialogue = dialogues[conversationState];
      setDialogueOptions(dialogue.options);
      typeText(dialogue.text);
    }
  }, [conversationState, isVisible, playerStats, anamVoiceId]);

  if (!isVisible) return null;

  return (
    <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 max-w-lg w-full mx-4 z-50">
      {/* ANAM Avatar */}
      <div className="flex justify-center mb-4">
        <div className="w-16 h-16 bg-[#6C5CE7] border-2 border-[#F9CA24] rounded-full flex items-center justify-center relative">
          <div className="text-2xl">🤖</div>
          {(isGenerating || isTyping) && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#00D1B2] rounded-full animate-pulse"></div>
          )}
        </div>
      </div>

      {/* Dialogue Box */}
      <div className="bg-[#151A33] border-2 border-[#6C5CE7] p-6 pixel-font relative">
        {/* Speech bubble tail */}
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-[#151A33] border-l-2 border-t-2 border-[#6C5CE7] rotate-45"></div>
        
        <div className="text-[#F9CA24] text-sm mb-2 flex items-center">
          <span>ANAM AI Guide</span>
          {isGenerating && <span className="ml-2 text-xs text-[#00D1B2]">🔊 Speaking...</span>}
        </div>
        
        <div className="text-[#E6E6E6] text-sm leading-relaxed mb-4 min-h-[60px]">
          {currentDialogue}
          {isTyping && <span className="animate-pulse">|</span>}
        </div>

        {/* Dialogue Options */}
        {!isTyping && dialogueOptions.length > 0 && (
          <div className="space-y-2">
            {dialogueOptions.map((option) => (
              <Button
                key={option.id}
                onClick={() => handleOptionClick(option)}
                variant="outline"
                size="sm"
                className="w-full text-left justify-start pixel-font text-xs border-[#6C5CE7] text-[#E6E6E6] hover:bg-[#6C5CE7] hover:text-white"
              >
                → {option.text}
              </Button>
            ))}
          </div>
        )}

        {/* Skip typing button */}
        {isTyping && (
          <Button
            onClick={() => {
              setIsTyping(false);
              setCurrentDialogue(dialogues[conversationState].text);
            }}
            size="sm"
            variant="ghost"
            className="absolute bottom-2 right-2 text-xs text-[#6C5CE7] hover:text-[#F9CA24]"
          >
            Skip
          </Button>
        )}
      </div>

      {/* Voice indicator */}
      {isGenerating && (
        <div className="mt-2 text-center">
          <div className="inline-flex items-center space-x-2 bg-[#0B1021] border border-[#00D1B2] px-3 py-1 rounded">
            <div className="w-2 h-2 bg-[#00D1B2] rounded-full animate-pulse"></div>
            <span className="text-xs text-[#00D1B2] pixel-font">AI Voice Active</span>
          </div>
        </div>
      )}
    </div>
  );
}