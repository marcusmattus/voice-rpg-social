import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  maxProgress: number;
  xpReward: number;
  completed: boolean;
}

interface QuestSystemProps {
  playerStats: {
    xp: number;
    level: number;
    completedQuests: string[];
  };
  onQuestComplete: (questId: string, xpReward: number) => void;
  worldState: any;
}

const INITIAL_QUESTS: Quest[] = [
  {
    id: 'first_portal',
    title: 'First Steps',
    description: 'Enter any voice portal to begin your journey',
    progress: 0,
    maxProgress: 1,
    xpReward: 25,
    completed: false
  },
  {
    id: 'meet_anam',
    title: 'Meet the Guide',
    description: 'Talk to ANAM to learn about the Voice Realm',
    progress: 0,
    maxProgress: 1,
    xpReward: 15,
    completed: false
  },
  {
    id: 'voice_time',
    title: 'Voice Explorer',
    description: 'Spend 30 seconds in a voice room',
    progress: 0,
    maxProgress: 30,
    xpReward: 50,
    completed: false
  },
  {
    id: 'social_butterfly',
    title: 'Social Butterfly',
    description: 'Join 3 different voice rooms',
    progress: 0,
    maxProgress: 3,
    xpReward: 75,
    completed: false
  }
];

export default function QuestSystem({ playerStats, onQuestComplete, worldState }: QuestSystemProps) {
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);
  const [showQuestLog, setShowQuestLog] = useState(false);
  const [completedQuestNotification, setCompletedQuestNotification] = useState<Quest | null>(null);

  useEffect(() => {
    // Load quests from localStorage
    const savedQuests = localStorage.getItem('voiceRPG_quests');
    if (savedQuests) {
      try {
        setQuests(JSON.parse(savedQuests));
      } catch (error) {
        console.error('Failed to load quests:', error);
      }
    }
  }, []);

  useEffect(() => {
    // Save quests to localStorage
    localStorage.setItem('voiceRPG_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    // Auto-complete ANAM quest when near ANAM
    const anamQuest = quests.find(q => q.id === 'meet_anam' && !q.completed);
    if (anamQuest && worldState?.worldState?.interactedNPCs?.includes('anam')) {
      completeQuest('meet_anam');
    }
  }, [worldState, quests]);

  const completeQuest = (questId: string) => {
    setQuests(prev => prev.map(quest => {
      if (quest.id === questId && !quest.completed) {
        const completedQuest = { ...quest, completed: true, progress: quest.maxProgress };
        setCompletedQuestNotification(completedQuest);
        onQuestComplete(questId, quest.xpReward);
        
        // Hide notification after 3 seconds
        setTimeout(() => {
          setCompletedQuestNotification(null);
        }, 3000);
        
        return completedQuest;
      }
      return quest;
    }));
  };

  const updateQuestProgress = (questId: string, progress: number) => {
    setQuests(prev => prev.map(quest => {
      if (quest.id === questId && !quest.completed) {
        const newProgress = Math.min(progress, quest.maxProgress);
        const updatedQuest = { ...quest, progress: newProgress };
        
        if (newProgress >= quest.maxProgress) {
          updatedQuest.completed = true;
          setCompletedQuestNotification(updatedQuest);
          onQuestComplete(questId, quest.xpReward);
          
          setTimeout(() => {
            setCompletedQuestNotification(null);
          }, 3000);
        }
        
        return updatedQuest;
      }
      return quest;
    }));
  };

  const activeQuests = quests.filter(quest => !quest.completed);
  const completedQuests = quests.filter(quest => quest.completed);

  return (
    <>
      {/* Quest Log Toggle Button */}
      <Button
        onClick={() => setShowQuestLog(!showQuestLog)}
        className="absolute top-20 left-4 pixel-font bg-[#151A33] border-2 border-[#F9CA24] text-[#F9CA24] hover:bg-[#F9CA24] hover:text-[#0B1021]"
        size="sm"
      >
        📋 Quests ({activeQuests.length})
      </Button>

      {/* Quest Log Panel */}
      {showQuestLog && (
        <div className="absolute top-32 left-4 w-80 max-h-96 bg-[#151A33] border-2 border-[#6C5CE7] p-4 overflow-y-auto">
          <div className="pixel-font text-[#F9CA24] text-lg mb-4">Quest Log</div>
          
          {/* Active Quests */}
          <div className="mb-4">
            <div className="pixel-font text-[#00D1B2] text-sm mb-2">Active Quests</div>
            {activeQuests.length === 0 ? (
              <p className="text-xs text-[#E6E6E6]/70">No active quests</p>
            ) : (
              <div className="space-y-3">
                {activeQuests.map(quest => (
                  <div key={quest.id} className="bg-[#0B1021] border border-[#6C5CE7] p-3">
                    <div className="pixel-font text-[#E6E6E6] text-sm mb-1">{quest.title}</div>
                    <p className="text-xs text-[#E6E6E6]/80 mb-2">{quest.description}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#00D1B2]">
                        Progress: {quest.progress}/{quest.maxProgress}
                      </span>
                      <span className="text-[#F9CA24]">+{quest.xpReward} XP</span>
                    </div>
                    <div className="w-full h-1 bg-[#151A33] mt-2">
                      <div 
                        className="h-full bg-[#00D1B2] transition-all duration-300"
                        style={{ width: `${(quest.progress / quest.maxProgress) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed Quests */}
          {completedQuests.length > 0 && (
            <div>
              <div className="pixel-font text-[#2ED573] text-sm mb-2">Completed</div>
              <div className="space-y-2">
                {completedQuests.map(quest => (
                  <div key={quest.id} className="bg-[#0B1021] border border-[#2ED573] p-2 opacity-75">
                    <div className="pixel-font text-[#2ED573] text-sm">{quest.title}</div>
                    <div className="text-xs text-[#E6E6E6]/60">+{quest.xpReward} XP earned</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quest Completion Notification */}
      {completedQuestNotification && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#151A33] border-2 border-[#2ED573] p-6 text-center animate-pulse z-50">
          <div className="text-4xl mb-2">🎉</div>
          <div className="pixel-font text-[#2ED573] text-lg mb-2">Quest Complete!</div>
          <div className="pixel-font text-[#E6E6E6] text-sm mb-2">{completedQuestNotification.title}</div>
          <div className="text-[#F9CA24] text-sm">+{completedQuestNotification.xpReward} XP</div>
        </div>
      )}

      {/* Quick Quest Tracker (always visible) */}
      {activeQuests.length > 0 && !showQuestLog && (
        <div className="absolute top-32 left-4 w-64 bg-[#151A33] border border-[#6C5CE7] p-3">
          <div className="pixel-font text-[#F9CA24] text-xs mb-2">Current Quest</div>
          {activeQuests.slice(0, 1).map(quest => (
            <div key={quest.id}>
              <div className="pixel-font text-[#E6E6E6] text-xs mb-1">{quest.title}</div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-[#00D1B2]">{quest.progress}/{quest.maxProgress}</span>
                <span className="text-[#F9CA24]">+{quest.xpReward} XP</span>
              </div>
              <div className="w-full h-1 bg-[#0B1021]">
                <div 
                  className="h-full bg-[#00D1B2] transition-all duration-300"
                  style={{ width: `${(quest.progress / quest.maxProgress) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}