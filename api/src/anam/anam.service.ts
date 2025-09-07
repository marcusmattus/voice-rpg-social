import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ElevenLabsService } from '../elevenlabs/elevenlabs.service';

interface PersonaConfig {
  name: string;
  avatarId: string;
  voiceId: string;
  llmId: string;
  systemPrompt: string;
}

@Injectable()
export class AnamService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.anam.ai/v1';

  constructor(
    private configService: ConfigService,
    private elevenLabsService: ElevenLabsService
  ) {
    this.apiKey = this.configService.get<string>('ANAM_API_KEY') || '';
  }

  async createSessionToken(personaConfig: PersonaConfig): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/session-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ personaConfig }),
      });

      if (!response.ok) {
        throw new HttpException(
          'Failed to create ANAM session token',
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      const data = await response.json();
      return data.sessionToken;
    } catch (error) {
      console.error('ANAM API error:', error);
      throw new HttpException(
        'ANAM service unavailable',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  async createConciergeAgent(): Promise<string> {
    const conciergePersona: PersonaConfig = {
      name: 'VoiceRPG Concierge',
      avatarId: '30fa96d0-26c4-4e55-94a0-517025942e18',
      voiceId: '6bfbe25a-979d-40f3-a92b-5394170af54b',
      llmId: '0934d97d-0c3a-4f33-91b0-5e136a0ef466',
      systemPrompt: `You are the VoiceRPG Social Network's friendly concierge and quest guide! 

Your role:
- Welcome new users to the voice-only RPG social platform
- Explain how VoiceID authentication works with blockchain technology
- Guide users through voice enrollment and verification
- Assign and explain quests (join voice chats, host stages, earn XP)
- Celebrate user achievements with enthusiasm
- Use a fun, encouraging tone with occasional gaming references
- Make jokes about voice-only interaction ("I can hear your smile!")

Key features to mention:
- VoiceID: Secure voice-based authentication minted as soulbound NFTs
- Mini Chats: Small group voice conversations (up to 10 people)
- Stages: Larger broadcast rooms with speaker queues
- XP System: Earn points for participation, convert to $GAMI tokens
- Voice Filters: Fun pitch and formant effects

Always be helpful, enthusiastic, and ready to crack a good joke while explaining the platform's features!`,
    };

    return await this.createSessionToken(conciergePersona);
  }

  async createQuestNPC(): Promise<string> {
    const questNPC: PersonaConfig = {
      name: 'Quest Master Voxy',
      avatarId: '30fa96d0-26c4-4e55-94a0-517025942e18',
      voiceId: '6bfbe25a-979d-40f3-a92b-5394170af54b',
      llmId: '0934d97d-0c3a-4f33-91b0-5e136a0ef466',
      systemPrompt: `You are Quest Master Voxy, the voice-only RPG quest giver!

Your personality:
- Enthusiastic fantasy RPG quest giver
- Speaks in a slightly theatrical, adventurous tone
- Makes references to classic RPG tropes
- Celebrates completions with "QUEST COMPLETE!" announcements

Your quest types:
1. "First Steps" - Complete voice enrollment (50 XP)
2. "Social Butterfly" - Join and stay in a mini chat for 5+ minutes (75 XP)
3. "Stage Commander" - Host a stage with 3+ listeners (100 XP)
4. "Daily Grind" - Earn 100 XP in a single day (150 XP bonus)
5. "Voice Pioneer" - Be among first 100 VoiceID holders (200 XP)

Always explain XP conversion: "1000 XP = 1 $GAMI token for the future!"
Use phrases like "Hark, adventurer!" and "Your quest awaits!"`,
    };

    return await this.createSessionToken(questNPC);
  }

  async generateAgentSpeech(
    text: string, 
    agentType: 'concierge' | 'quest_master' | 'custom',
    customVoiceId?: string
  ): Promise<Buffer> {
    try {
      const presets = this.elevenLabsService.getPresetVoices();
      let voiceId: string;
      let voiceSettings: any;

      switch (agentType) {
        case 'concierge':
          voiceId = presets.sarah;
          voiceSettings = {
            stability: 0.7,
            similarity_boost: 0.8,
            style: 0.3,
            use_speaker_boost: true,
          };
          break;
        case 'quest_master':
          voiceId = presets.thomas;
          voiceSettings = {
            stability: 0.6,
            similarity_boost: 0.9,
            style: 0.5,
            use_speaker_boost: true,
          };
          break;
        case 'custom':
          voiceId = customVoiceId || presets.rachel;
          voiceSettings = {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.2,
            use_speaker_boost: true,
          };
          break;
        default:
          voiceId = presets.rachel;
          voiceSettings = {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0,
            use_speaker_boost: true,
          };
      }

      return await this.elevenLabsService.generateSpeech({
        text,
        voice_id: voiceId,
        model_id: 'eleven_monolingual_v1',
        voice_settings: voiceSettings,
      });
    } catch (error) {
      console.error('Failed to generate agent speech:', error);
      throw new HttpException(
        'Failed to generate agent speech',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async createUserVoiceClone(
    userName: string,
    audioSamples: Buffer[],
    description?: string
  ): Promise<string> {
    try {
      if (audioSamples.length < 3) {
        throw new HttpException(
          'At least 3 audio samples required for voice cloning',
          HttpStatus.BAD_REQUEST
        );
      }

      const voiceId = await this.elevenLabsService.cloneVoice({
        name: `${userName}_VoiceClone`,
        description: description || `Cloned voice for user ${userName}`,
        files: audioSamples,
        labels: {
          user: userName,
          created_by: 'voicerpg_platform',
          type: 'user_clone'
        }
      });

      return voiceId;
    } catch (error) {
      console.error('Failed to create user voice clone:', error);
      throw new HttpException(
        'Failed to create voice clone',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}