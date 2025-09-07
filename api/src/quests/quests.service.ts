import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quest, QuestType, QuestStatus } from '../entities/quest.entity';
import { User } from '../entities/user.entity';

export interface CreateQuestDto {
  title: string;
  description: string;
  type: QuestType;
  targetValue: number;
  xpReward: number;
  userId: string;
}

@Injectable()
export class QuestsService {
  constructor(
    @InjectRepository(Quest)
    private questRepository: Repository<Quest>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createQuest(createQuestDto: CreateQuestDto): Promise<Quest> {
    const user = await this.userRepository.findOne({
      where: { id: createQuestDto.userId }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const quest = this.questRepository.create({
      ...createQuestDto,
      user,
    });

    return await this.questRepository.save(quest);
  }

  async initializeDefaultQuests(walletAddress: string): Promise<Quest[]> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const defaultQuests = [
      {
        title: "First Steps: Complete Voice Enrollment",
        description: "Enroll your voice and mint your VoiceID NFT to prove your identity",
        type: QuestType.COMPLETE_VOICE_ENROLLMENT,
        targetValue: 1,
        xpReward: 50,
        userId: user.id,
      },
      {
        title: "Social Butterfly: Join a Mini Chat",
        description: "Join a mini chat room and stay for at least 5 minutes",
        type: QuestType.JOIN_CHAT,
        targetValue: 300, // 5 minutes in seconds
        xpReward: 75,
        userId: user.id,
      },
      {
        title: "Stage Commander: Host a Stage",
        description: "Host a stage room and attract at least 3 listeners",
        type: QuestType.HOST_STAGE,
        targetValue: 3,
        xpReward: 100,
        userId: user.id,
      },
      {
        title: "Daily Grind: Earn 100 XP Today",
        description: "Earn a total of 100 XP in a single day",
        type: QuestType.EARN_XP,
        targetValue: 100,
        xpReward: 150,
        userId: user.id,
      },
    ];

    const quests = await Promise.all(
      defaultQuests.map(questData => this.createQuest(questData))
    );

    return quests;
  }

  async getUserQuests(walletAddress: string): Promise<Quest[]> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user) {
      return [];
    }

    return await this.questRepository.find({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' }
    });
  }

  async updateQuestProgress(
    walletAddress: string,
    questType: QuestType,
    progressValue: number
  ): Promise<Quest | null> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user) {
      return null;
    }

    const quest = await this.questRepository.findOne({
      where: {
        user: { id: user.id },
        type: questType,
        status: QuestStatus.ACTIVE
      }
    });

    if (!quest) {
      return null;
    }

    quest.currentProgress = Math.min(progressValue, quest.targetValue);

    if (quest.currentProgress >= quest.targetValue) {
      quest.status = QuestStatus.COMPLETED;
      
      // Award XP to user
      user.xp += quest.xpReward;
      user.level = Math.floor(user.xp / 100) + 1; // Level up every 100 XP
      await this.userRepository.save(user);
    }

    return await this.questRepository.save(quest);
  }

  async completeQuest(questId: string, walletAddress: string): Promise<Quest> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    const quest = await this.questRepository.findOne({
      where: { id: questId, user: { id: user.id } }
    });

    if (!quest) {
      throw new Error('Quest not found');
    }

    if (quest.status === QuestStatus.COMPLETED) {
      throw new Error('Quest already completed');
    }

    quest.status = QuestStatus.COMPLETED;
    quest.currentProgress = quest.targetValue;

    // Award XP to user
    user.xp += quest.xpReward;
    user.level = Math.floor(user.xp / 100) + 1;
    await this.userRepository.save(user);

    return await this.questRepository.save(quest);
  }

  async getQuestStats(walletAddress: string) {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user) {
      return {
        totalQuests: 0,
        completedQuests: 0,
        activeQuests: 0,
        totalXP: 0,
        level: 1
      };
    }

    const [totalQuests, completedQuests, activeQuests] = await Promise.all([
      this.questRepository.count({ where: { user: { id: user.id } } }),
      this.questRepository.count({ 
        where: { user: { id: user.id }, status: QuestStatus.COMPLETED } 
      }),
      this.questRepository.count({ 
        where: { user: { id: user.id }, status: QuestStatus.ACTIVE } 
      }),
    ]);

    return {
      totalQuests,
      completedQuests,
      activeQuests,
      totalXP: user.xp,
      level: user.level
    };
  }
}