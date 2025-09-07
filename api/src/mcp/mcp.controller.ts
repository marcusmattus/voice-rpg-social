import { Body, Controller, Post } from '@nestjs/common';
import { ElevenLabsService } from '../elevenlabs/elevenlabs.service';

@Controller('mcp')
export class McpController {
  constructor(private readonly eleven: ElevenLabsService) {}

  @Post('elevenlabs.generate')
  async mcpElevenGenerate(
    @Body()
    body: {
      text: string;
      voice_id: string;
      model_id?: string;
      voice_settings?: {
        stability: number;
        similarity_boost: number;
        style?: number;
        use_speaker_boost?: boolean;
      };
    }
  ) {
    const audio = await this.eleven.generateSpeech(body);
    return { success: true, audio: Buffer.from(audio).toString('base64') };
  }

  @Post('elevenlabs.voices')
  async mcpElevenVoices() {
    const voices = await this.eleven.getVoices();
    return { success: true, voices, presets: this.eleven.getPresetVoices() };
  }
}
