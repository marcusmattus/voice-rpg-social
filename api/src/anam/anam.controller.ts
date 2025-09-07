import { Controller, Post, Body, Get, Res, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { AnamService } from './anam.service';

@Controller('anam')
export class AnamController {
  constructor(private readonly anamService: AnamService) {}

  @Get('concierge')
  async getConciergeToken() {
    try {
      const sessionToken = await this.anamService.createConciergeAgent();
      return {
        success: true,
        sessionToken,
        message: 'Concierge agent session created'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Get('quest-master')
  async getQuestMasterToken() {
    try {
      const sessionToken = await this.anamService.createQuestNPC();
      return {
        success: true,
        sessionToken,
        message: 'Quest Master session created'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Post('custom-agent')
  async createCustomAgent(@Body() body: {
    name: string;
    systemPrompt: string;
    avatarId?: string;
    voiceId?: string;
  }) {
    try {
      const personaConfig = {
        name: body.name,
        avatarId: body.avatarId || '30fa96d0-26c4-4e55-94a0-517025942e18',
        voiceId: body.voiceId || '6bfbe25a-979d-40f3-a92b-5394170af54b',
        llmId: '0934d97d-0c3a-4f33-91b0-5e136a0ef466',
        systemPrompt: body.systemPrompt,
      };

      const sessionToken = await this.anamService.createSessionToken(personaConfig);
      return {
        success: true,
        sessionToken,
        message: 'Custom agent session created'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Post('generate-speech')
  async generateAgentSpeech(
    @Body() body: {
      text: string;
      agentType: 'concierge' | 'quest_master' | 'custom';
      customVoiceId?: string;
    },
    @Res() res: Response
  ) {
    try {
      const audioBuffer = await this.anamService.generateAgentSpeech(
        body.text,
        body.agentType,
        body.customVoiceId
      );

      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Content-Disposition', 'attachment; filename="agent_speech.mp3"');
      
      return res.send(audioBuffer);
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  @Post('clone-user-voice')
  @UseInterceptors(FilesInterceptor('audioSamples', 5))
  async cloneUserVoice(
    @Body() body: { userName: string; description?: string },
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      if (!files || files.length < 3) {
        return {
          success: false,
          error: 'At least 3 audio samples required'
        };
      }

      const audioBuffers = files.map(file => file.buffer);
      const voiceId = await this.anamService.createUserVoiceClone(
        body.userName,
        audioBuffers,
        body.description
      );

      return {
        success: true,
        voiceId,
        message: 'User voice cloned successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Post('interactive-response')
  async generateInteractiveResponse(
    @Body() body: {
      userMessage: string;
      agentType: 'concierge' | 'quest_master';
      context?: any;
    }
  ) {
    try {
      // Generate contextual response based on agent type and user message
      let response: string;
      
      if (body.agentType === 'concierge') {
        response = this.generateConciergeResponse(body.userMessage, body.context);
      } else {
        response = this.generateQuestMasterResponse(body.userMessage, body.context);
      }

      // Generate speech for the response
      const audioBuffer = await this.anamService.generateAgentSpeech(
        response,
        body.agentType
      );

      return {
        success: true,
        textResponse: response,
        audioResponse: audioBuffer.toString('base64'),
        agentType: body.agentType
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  private generateConciergeResponse(userMessage: string, context: any): string {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('voice') || lowerMessage.includes('enroll')) {
      return "Welcome to VoiceRPG! To get started, you'll need to enroll your voice by recording our special passphrase three times. This creates your unique VoiceID - a soulbound NFT that proves your identity on the blockchain. Think of it as your magical voice signature! Ready to begin your adventure?";
    }
    
    if (lowerMessage.includes('quest') || lowerMessage.includes('xp')) {
      return "Ah, eager for quests I see! In VoiceRPG, you earn XP by completing social activities - join voice chats, host stages, and interact with other adventurers. Every 1000 XP can be converted to 1 GAMI token. Your journey to riches starts with your voice!";
    }
    
    if (lowerMessage.includes('room') || lowerMessage.includes('chat')) {
      return "Our voice rooms are where the magic happens! Mini Chats are intimate spaces for up to 10 adventurers, while Stages are grand halls where you can broadcast to up to 100 listeners. No text here - only the power of your voice! Which adventure calls to you?";
    }

    return "Greetings, brave adventurer! I'm here to guide you through VoiceRPG Social - where your voice is your passport to blockchain-powered adventures. What would you like to know about our magical realm of voice-only social questing?";
  }

  private generateQuestMasterResponse(userMessage: string, context: any): string {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('quest') || lowerMessage.includes('mission')) {
      return "Hark, adventurer! I have noble quests awaiting your valor! Complete your Voice Enrollment for 50 XP, join a Mini Chat for 75 XP, or host a grand Stage for 100 XP! Each deed brings you closer to the legendary 1000 XP needed for a precious GAMI token. Your destiny awaits!";
    }
    
    if (lowerMessage.includes('reward') || lowerMessage.includes('xp')) {
      return "Ah, you seek the treasures of experience! Every quest completed adds to your legendary status. Voice Enrollment grants 50 XP, Social Butterfly deeds earn 75 XP, and Stage Commander feats bring 100 XP! Gather 1000 XP and claim your GAMI token reward!";
    }
    
    if (lowerMessage.includes('level') || lowerMessage.includes('progress')) {
      return "Your progression through the realms is marked by levels, noble one! Every 100 XP earned raises your level, showing all in the realm your growing power and social prowess. Rise through the ranks and become a legend!";
    }

    return "Greetings, valiant adventurer! I am Quest Master Voxy, keeper of legendary deeds and grantor of XP rewards! Speak your desires, and I shall guide you to glory and GAMI tokens beyond measure!";
  }
}