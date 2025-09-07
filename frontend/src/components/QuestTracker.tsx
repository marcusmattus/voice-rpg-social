'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

interface Quest {
  id: string;
  title: string;
  description: string;
  type: string;
  currentProgress: number;
  targetValue: number;
  xpReward: number;
  status: 'active' | 'completed' | 'expired';
  createdAt: string;
}

interface QuestStats {
  totalQuests: number;
  completedQuests: number;
  activeQuests: number;
  totalXP: number;
  level: number;
}

interface AnamAgent {
  sessionToken: string;
  isActive: boolean;
}

export default function QuestTracker() {
  const { address } = useAccount();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [stats, setStats] = useState<QuestStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [questMaster, setQuestMaster] = useState<AnamAgent | null>(null);
  const [showAgent, setShowAgent] = useState(false);

  useEffect(() => {
    if (address) {
      fetchQuests();
      fetchStats();
      initializeQuestMaster();
    }
  }, [address]);

  const fetchQuests = async () => {
    if (!address) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quests/user/${address}`);
      const data = await response.json();
      
      if (data.success) {
        setQuests(data.quests);
      } else {
        // Initialize quests if none exist
        await initializeQuests();
      }
    } catch (error) {
      console.error('Failed to fetch quests:', error);
    }
  };

  const fetchStats = async () => {
    if (!address) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quests/stats/${address}`);
      const data = await response.json();
      
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch quest stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeQuests = async () => {
    if (!address) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quests/initialize/${address}`, {
        method: 'POST'
      });
      const data = await response.json();
      
      if (data.success) {
        setQuests(data.quests);
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to initialize quests:', error);
    }
  };

  const initializeQuestMaster = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/anam/quest-master`);
      const data = await response.json();
      
      if (data.success) {
        setQuestMaster({
          sessionToken: data.sessionToken,
          isActive: false
        });
      }
    } catch (error) {
      console.error('Failed to initialize Quest Master:', error);
    }
  };

  const getProgressPercentage = (quest: Quest) => {
    return Math.min((quest.currentProgress / quest.targetValue) * 100, 100);
  };

  const getQuestTypeIcon = (type: string) => {
    const icons = {
      'join_chat': '💬',
      'host_stage': '🎤',
      'earn_xp': '⭐',
      'complete_voice_enrollment': '🎯'
    };
    return icons[type] || '📋';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'active': 'border-blue-500 bg-blue-50',
      'completed': 'border-green-500 bg-green-50',
      'expired': 'border-gray-400 bg-gray-50'
    };
    return colors[status] || 'border-gray-300 bg-white';
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header with Stats */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-6 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">🎮 Quest Tracker</h1>
            <p className="opacity-90">Your RPG adventure progress</p>
          </div>
          
          {questMaster && (
            <button
              onClick={() => setShowAgent(!showAgent)}
              className="px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
            >
              🧙‍♂️ Quest Master
            </button>
          )}
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.level}</div>
              <div className="text-sm opacity-80">Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.totalXP}</div>
              <div className="text-sm opacity-80">Total XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.activeQuests}</div>
              <div className="text-sm opacity-80">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.completedQuests}</div>
              <div className="text-sm opacity-80">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{Math.floor(stats.totalXP / 1000)}</div>
              <div className="text-sm opacity-80">$GAMI</div>
            </div>
          </div>
        )}
      </div>

      {/* Quest Master Agent */}
      {showAgent && questMaster && (
        <div className="bg-gray-900 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🧙‍♂️</span>
            <div>
              <h3 className="text-white font-bold text-lg">Quest Master Voxy</h3>
              <p className="text-gray-400 text-sm">Your magical quest guide</p>
            </div>
          </div>
          
          {/* ANAM Agent Integration - This would be the actual agent interface */}
          <div id="quest-master-agent" className="bg-black rounded-lg p-4 h-64 flex items-center justify-center">
            <p className="text-gray-400">🎭 ANAM Agent would appear here</p>
            <p className="text-xs text-gray-500 ml-2">Token: {questMaster.sessionToken.slice(0, 20)}...</p>
          </div>
        </div>
      )}

      {/* Quests List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">🗡️ Active Quests</h2>
        
        {quests.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📜</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No quests available</h3>
            <p className="text-gray-500">Complete voice enrollment to unlock quests!</p>
          </div>
        ) : (
          quests.map((quest) => (
            <div
              key={quest.id}
              className={`border-2 rounded-xl p-6 transition-all hover:shadow-lg ${getStatusColor(quest.status)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <span className="text-3xl">{getQuestTypeIcon(quest.type)}</span>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg text-gray-800">{quest.title}</h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          quest.status === 'completed'
                            ? 'bg-green-200 text-green-800'
                            : quest.status === 'active'
                            ? 'bg-blue-200 text-blue-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {quest.status}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{quest.description}</p>
                    
                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress: {quest.currentProgress} / {quest.targetValue}</span>
                        <span>{Math.round(getProgressPercentage(quest))}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            quest.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${getProgressPercentage(quest)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>⭐ Reward: {quest.xpReward} XP</span>
                      <span>📅 {new Date(quest.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                {quest.status === 'completed' && (
                  <div className="flex items-center justify-center w-16 h-16 bg-green-500 text-white rounded-full">
                    <span className="text-2xl">✅</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* XP to GAMI Conversion Info */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div>
            <h4 className="font-semibold text-yellow-800">$GAMI Token Conversion</h4>
            <p className="text-yellow-700 text-sm">
              Earn 1000 XP to convert to 1 $GAMI token on Base Sepolia testnet!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}