import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  BadRequestException,
} from '@nestjs/common';
import { QuestsService } from './quests.service';
import { QuestType } from '../entities/quest.entity';

@Controller('quests')
export class QuestsController {
  constructor(private readonly questsService: QuestsService) {}

  @Get('user/:walletAddress')
  async getUserQuests(@Param('walletAddress') walletAddress: string) {
    try {
      const quests = await this.questsService.getUserQuests(walletAddress);
      return {
        success: true,
        quests,
        count: quests.length
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('initialize/:walletAddress')
  async initializeQuests(@Param('walletAddress') walletAddress: string) {
    try {
      const quests = await this.questsService.initializeDefaultQuests(walletAddress);
      return {
        success: true,
        quests,
        message: 'Default quests initialized'
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Put('progress/:walletAddress')
  async updateQuestProgress(
    @Param('walletAddress') walletAddress: string,
    @Body() body: {
      questType: QuestType;
      progressValue: number;
    }
  ) {
    try {
      const quest = await this.questsService.updateQuestProgress(
        walletAddress,
        body.questType,
        body.progressValue
      );

      if (!quest) {
        return {
          success: false,
          message: 'No active quest found for this type'
        };
      }

      return {
        success: true,
        quest,
        message: quest.status === 'completed' 
          ? `🎉 Quest completed! +${quest.xpReward} XP awarded!`
          : 'Quest progress updated'
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('complete/:questId')
  async completeQuest(
    @Param('questId') questId: string,
    @Body() body: { walletAddress: string }
  ) {
    try {
      const quest = await this.questsService.completeQuest(questId, body.walletAddress);
      return {
        success: true,
        quest,
        message: `🎉 Quest completed! +${quest.xpReward} XP awarded!`
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Get('stats/:walletAddress')
  async getQuestStats(@Param('walletAddress') walletAddress: string) {
    try {
      const stats = await this.questsService.getQuestStats(walletAddress);
      return {
        success: true,
        stats
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}