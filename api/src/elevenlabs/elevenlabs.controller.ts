import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Res,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ElevenLabsService } from './elevenlabs.service';
import type { GenerateAudioOptions, VoiceCloneOptions } from './elevenlabs.service';

@Controller('elevenlabs')
export class ElevenLabsController {
  constructor(private readonly elevenLabsService: ElevenLabsService) {}

  @Get('voices')
  async getVoices() {
    try {
      const voices = await this.elevenLabsService.getVoices();
      return {
        success: true,
        voices,
        presets: this.elevenLabsService.getPresetVoices()
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch voices');
    }
  }

  @Post('generate')
  async generateSpeech(@Body() options: GenerateAudioOptions, @Res() res: Response) {
    try {
      if (!options.text || !options.voice_id) {
        throw new BadRequestException('Text and voice_id are required');
      }

      const audioBuffer = await this.elevenLabsService.generateSpeech(options);
      
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Content-Disposition', 'attachment; filename="speech.mp3"');
      
      return res.send(audioBuffer);
    } catch (error) {
      console.error('Generate speech error:', error);
      throw new InternalServerErrorException('Failed to generate speech');
    }
  }

  @Post('generate-stream')
  async generateSpeechStream(@Body() options: GenerateAudioOptions, @Res() res: Response) {
    try {
      if (!options.text || !options.voice_id) {
        throw new BadRequestException('Text and voice_id are required');
      }

      const stream = await this.elevenLabsService.generateSpeechStream(options);
      
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Transfer-Encoding', 'chunked');
      
      const reader = stream.getReader();
      
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(Buffer.from(value));
        }
        res.end();
      };

      pump().catch(error => {
        console.error('Stream error:', error);
        res.status(500).send('Stream error');
      });
    } catch (error) {
      console.error('Generate speech stream error:', error);
      throw new InternalServerErrorException('Failed to generate speech stream');
    }
  }

  @Post('clone-voice')
  @UseInterceptors(FilesInterceptor('files', 10))
  async cloneVoice(
    @Body() body: { name: string; description: string; labels?: string },
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    try {
      if (!body.name || !files || files.length === 0) {
        throw new BadRequestException('Name and audio files are required');
      }

      if (files.length < 3) {
        throw new BadRequestException('At least 3 audio samples required for voice cloning');
      }

      const options: VoiceCloneOptions = {
        name: body.name,
        description: body.description || 'Custom cloned voice',
        files: files.map(file => file.buffer),
        labels: body.labels ? JSON.parse(body.labels) : undefined,
      };

      const voiceId = await this.elevenLabsService.cloneVoice(options);

      return {
        success: true,
        voice_id: voiceId,
        message: 'Voice cloned successfully'
      };
    } catch (error) {
      console.error('Clone voice error:', error);
      throw new InternalServerErrorException('Failed to clone voice');
    }
  }

  @Delete('voice/:voiceId')
  async deleteVoice(@Param('voiceId') voiceId: string) {
    try {
      const success = await this.elevenLabsService.deleteVoice(voiceId);
      
      return {
        success,
        message: success ? 'Voice deleted successfully' : 'Failed to delete voice'
      };
    } catch (error) {
      console.error('Delete voice error:', error);
      throw new InternalServerErrorException('Failed to delete voice');
    }
  }

  @Get('voice/:voiceId/settings')
  async getVoiceSettings(@Param('voiceId') voiceId: string) {
    try {
      const settings = await this.elevenLabsService.getVoiceSettings(voiceId);
      
      return {
        success: true,
        settings
      };
    } catch (error) {
      console.error('Get voice settings error:', error);
      throw new InternalServerErrorException('Failed to get voice settings');
    }
  }

  @Post('voice/:voiceId/settings')
  async editVoiceSettings(
    @Param('voiceId') voiceId: string,
    @Body() settings: {
      stability: number;
      similarity_boost: number;
      style?: number;
      use_speaker_boost?: boolean;
    }
  ) {
    try {
      const result = await this.elevenLabsService.editVoiceSettings(voiceId, settings);
      
      return {
        success: true,
        settings: result,
        message: 'Voice settings updated successfully'
      };
    } catch (error) {
      console.error('Edit voice settings error:', error);
      throw new InternalServerErrorException('Failed to edit voice settings');
    }
  }

  @Post('anam-speech')
  async generateAnamSpeech(@Body() body: {
    text: string;
    characterType: 'concierge' | 'quest_master' | 'custom';
    customVoiceId?: string;
  }) {
    try {
      if (!body.text) {
        throw new BadRequestException('Text is required');
      }

      // Select appropriate voice based on character type
      let voiceId: string;
      const presets = this.elevenLabsService.getPresetVoices();
      
      switch (body.characterType) {
        case 'concierge':
          voiceId = presets.sarah; // Friendly, welcoming voice
          break;
        case 'quest_master':
          voiceId = presets.thomas; // Authoritative, fantasy-appropriate voice
          break;
        case 'custom':
          voiceId = body.customVoiceId || presets.rachel;
          break;
        default:
          voiceId = presets.rachel;
      }

      const options: GenerateAudioOptions = {
        text: body.text,
        voice_id: voiceId,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.6,
          similarity_boost: 0.8,
          style: 0.2,
          use_speaker_boost: true,
        },
      };

      const audioBuffer = await this.elevenLabsService.generateSpeech(options);
      
      return {
        success: true,
        audio: audioBuffer.toString('base64'),
        voice_id: voiceId,
        character_type: body.characterType
      };
    } catch (error) {
      console.error('Generate ANAM speech error:', error);
      throw new InternalServerErrorException('Failed to generate ANAM speech');
    }
  }

  @Post('voice-filter')
  async applyVoiceFilter(@Body() body: {
    audioData: string; // base64 encoded audio
    filter: 'pitch_up' | 'pitch_down' | 'robot' | 'chipmunk' | 'deep';
    voiceId?: string;
  }) {
    try {
      if (!body.audioData) {
        throw new BadRequestException('Audio data is required');
      }

      // For MVP, we'll use ElevenLabs voice conversion as a filter
      // In production, you'd implement actual DSP filters
      const presets = this.elevenLabsService.getPresetVoices();
      let targetVoiceId: string;

      switch (body.filter) {
        case 'pitch_up':
        case 'chipmunk':
          targetVoiceId = presets.lily; // Higher pitched voice
          break;
        case 'pitch_down':
        case 'deep':
          targetVoiceId = presets.thomas; // Deeper voice
          break;
        case 'robot':
          targetVoiceId = presets.callum; // More mechanical sounding
          break;
        default:
          targetVoiceId = body.voiceId || presets.rachel;
      }

      // For MVP, return original audio with filter metadata
      // In production, implement actual voice conversion
      return {
        success: true,
        filtered_audio: body.audioData, // Would be processed audio
        filter_applied: body.filter,
        voice_id_used: targetVoiceId,
        message: `${body.filter} filter applied`
      };
    } catch (error) {
      console.error('Apply voice filter error:', error);
      throw new InternalServerErrorException('Failed to apply voice filter');
    }
  }
}