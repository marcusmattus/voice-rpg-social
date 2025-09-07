import { useState, useEffect } from 'react';

interface WorldState {
  playerPosition: { x: number; y: number };
  visitedPortals: string[];
  interactedNPCs: string[];
  collectedItems: string[];
  currentQuests: Quest[];
  worldTime: number;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  maxProgress: number;
  xpReward: number;
  completed: boolean;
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
  }
];

export function useWorldState() {
  const [worldState, setWorldState] = useState<WorldState>({
    playerPosition: { x: 400, y: 300 },
    visitedPortals: [],
    interactedNPCs: [],
    collectedItems: [],
    currentQuests: INITIAL_QUESTS,
    worldTime: 0
  });

  // Load world state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('voiceRPG_worldState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setWorldState(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Failed to load world state:', error);
      }
    }
  }, []);

  // Save world state to localStorage
  useEffect(() => {
    localStorage.setItem('voiceRPG_worldState', JSON.stringify(worldState));
  }, [worldState]);

  // World time ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setWorldState(prev => ({
        ...prev,
        worldTime: prev.worldTime + 1
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updatePlayerPosition = (position: { x: number; y: number }) => {
    setWorldState(prev => ({
      ...prev,
      playerPosition: position
    }));
  };

  const visitPortal = (portalId: string) => {
    setWorldState(prev => {
      if (prev.visitedPortals.includes(portalId)) return prev;
      
      const updatedQuests = prev.currentQuests.map(quest => {
        if (quest.id === 'first_portal' && !quest.completed) {
          return { ...quest, progress: 1, completed: true };
        }
        return quest;
      });

      return {
        ...prev,
        visitedPortals: [...prev.visitedPortals, portalId],
        currentQuests: updatedQuests
      };
    });
  };

  const interactWithNPC = (npcId: string) => {
    setWorldState(prev => {
      if (prev.interactedNPCs.includes(npcId)) return prev;
      
      const updatedQuests = prev.currentQuests.map(quest => {
        if (quest.id === 'meet_anam' && npcId === 'anam' && !quest.completed) {
          return { ...quest, progress: 1, completed: true };
        }
        return quest;
      });

      return {
        ...prev,
        interactedNPCs: [...prev.interactedNPCs, npcId],
        currentQuests: updatedQuests
      };
    });
  };

  const updateQuestProgress = (questId: string, progress: number) => {
    setWorldState(prev => ({
      ...prev,
      currentQuests: prev.currentQuests.map(quest => {
        if (quest.id === questId && !quest.completed) {
          const newProgress = Math.min(progress, quest.maxProgress);
          return {
            ...quest,
            progress: newProgress,
            completed: newProgress >= quest.maxProgress
          };
        }
        return quest;
      })
    }));
  };

  const collectItem = (itemId: string) => {
    setWorldState(prev => ({
      ...prev,
      collectedItems: [...prev.collectedItems, itemId]
    }));
  };

  const getActiveQuests = () => {
    return worldState.currentQuests.filter(quest => !quest.completed);
  };

  const getCompletedQuests = () => {
    return worldState.currentQuests.filter(quest => quest.completed);
  };

  return {
    worldState,
    updatePlayerPosition,
    visitPortal,
    interactWithNPC,
    updateQuestProgress,
    collectItem,
    getActiveQuests,
    getCompletedQuests
  };
}