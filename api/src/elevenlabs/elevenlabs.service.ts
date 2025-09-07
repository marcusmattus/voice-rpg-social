import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface Voice {
  voice_id: string;
  name: string;
  description: string;
  category: string;
  labels: Record<string, any>;
}

export interface GenerateAudioOptions {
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

export interface VoiceCloneOptions {
  name: string;
  description: string;
  files: Buffer[];
  labels?: Record<string, any>;
}

@Injectable()
export class ElevenLabsService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://api.elevenlabs.io/v1';

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('ELEVENLABS_API_KEY') || '';
  }

  private async makeRequest(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<any> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'xi-api-key': this.apiKey,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new HttpException(
        `ElevenLabs API error: ${response.statusText}`,
        response.status
      );
    }

    return response;
  }

  async getVoices(): Promise<Voice[]> {
    try {
      const response = await this.makeRequest('/voices');
      const data = await response.json();
      return data.voices || [];
    } catch (error) {
      console.error('Failed to get voices:', error);
      throw new HttpException(
        'Failed to fetch voices',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async generateSpeech(options: GenerateAudioOptions): Promise<Buffer> {
    try {
      const response = await this.makeRequest(
        `/text-to-speech/${options.voice_id}`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: options.text,
            model_id: options.model_id || 'eleven_monolingual_v1',
            voice_settings: options.voice_settings || {
              stability: 0.5,
              similarity_boost: 0.75,
              style: 0,
              use_speaker_boost: true,
            },
          }),
        }
      );

      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (error) {
      console.error('Failed to generate speech:', error);
      throw new HttpException(
        'Failed to generate speech',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async generateSpeechStream(options: GenerateAudioOptions): Promise<ReadableStream> {
    try {
      const response = await this.makeRequest(
        `/text-to-speech/${options.voice_id}/stream`,
        {
          method: 'POST',
          body: JSON.stringify({
            text: options.text,
            model_id: options.model_id || 'eleven_monolingual_v1',
            voice_settings: options.voice_settings || {
              stability: 0.5,
              similarity_boost: 0.75,
              style: 0,
              use_speaker_boost: true,
            },
          }),
        }
      );

      return response.body;
    } catch (error) {
      console.error('Failed to generate speech stream:', error);
      throw new HttpException(
        'Failed to generate speech stream',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async cloneVoice(options: VoiceCloneOptions): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('name', options.name);
      formData.append('description', options.description);
      
      if (options.labels) {
        formData.append('labels', JSON.stringify(options.labels));
      }

      // Add audio files
      options.files.forEach((file, index) => {
        const blob = new Blob([file.buffer], { type: 'audio/wav' });
        formData.append('files', blob, `sample_${index}.wav`);
      });

      const response = await fetch(`${this.baseUrl}/voices/add`, {
        method: 'POST',
        headers: {
          'xi-api-key': this.apiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new HttpException(
          `Failed to clone voice: ${response.statusText}`,
          response.status
        );
      }

      const data = await response.json();
      return data.voice_id;
    } catch (error) {
      console.error('Failed to clone voice:', error);
      throw new HttpException(
        'Failed to clone voice',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async deleteVoice(voiceId: string): Promise<boolean> {
    try {
      const response = await this.makeRequest(`/voices/${voiceId}`, {
        method: 'DELETE',
      });

      return response.ok;
    } catch (error) {
      console.error('Failed to delete voice:', error);
      return false;
    }
  }

  async getVoiceSettings(voiceId: string) {
    try {
      const response = await this.makeRequest(`/voices/${voiceId}/settings`);
      return await response.json();
    } catch (error) {
      console.error('Failed to get voice settings:', error);
      throw new HttpException(
        'Failed to get voice settings',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async editVoiceSettings(
    voiceId: string,
    settings: {
      stability: number;
      similarity_boost: number;
      style?: number;
      use_speaker_boost?: boolean;
    }
  ) {
    try {
      const response = await this.makeRequest(`/voices/${voiceId}/settings/edit`, {
        method: 'POST',
        body: JSON.stringify(settings),
      });

      return await response.json();
    } catch (error) {
      console.error('Failed to edit voice settings:', error);
      throw new HttpException(
        'Failed to edit voice settings',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // Preset voices for quick access
  getPresetVoices() {
    return {
      // Default ElevenLabs voices
      rachel: '21m00Tcm4TlvDq8ikWAM',
      drew: '29vD33N1CtxCmqQRPOHJ',
      clyde: '2EiwWnXFnvU5JabPnv8n',
      paul: '5Q0t7uMcjvnagumLfvZi',
      domi: 'AZnzlk1XvdvUeBnXmlld',
      dave: 'CYw3kZ02Hs0563khs1Fj',
      fin: 'D38z5RcWu1voky8WS1ja',
      sarah: 'EXAVITQu4vr4xnSDxMaL',
      antoni: 'ErXwobaYiN019PkySvjV',
      thomas: 'GBv7mTt0atIp3Br8iCZE',
      emily: 'LcfcDJNUP1GQjkzn1xUU',
      elli: 'MF3mGyEYCl7XYWbV9V6O',
      callum: 'N2lVS1w4EtoT3dr4eOWO',
      patrick: 'ODq5zmih8GrVes37Dizd',
      harry: 'SOYHLrjzK2X1ezoPC6cr',
      liam: 'TX3LPaxmHKxFdv7VOQHJ',
      dorothy: 'ThT5KcBeYPX3keUQqHPh',
      josh: 'TxGEqnHWrfWFTfGW9XjX',
      arnold: 'VR6AewLTigWG4xSOukaG',
      charlotte: 'XB0fDUnXU5powFXDhCwa',
      matilda: 'XrExE9yKIg1WjnnlVkGX',
      james: 'ZQe5CqHNLWdVhgUP2OJh',
      joseph: 'Zlb1dXrM653N07WRdFW3',
      jeremy: 'bVMeCyTHy58xNoL34h3p',
      michael: 'flq6f7yk4E4fJM5XTYuZ',
      ethan: 'g5CIjZEefAph4nQFvHAz',
      gigi: 'jBpfuIE2acCO8z3wKNLl',
      freya: 'jsCqWAovK2LkecY7zXl4',
      grace: 'oWAxZDx7w5VEj9dCyTzz',
      daniel: 'onwK4e9ZLuTAKqWW03F9',
      lily: 'pFZP5JQG7iQjIQuC4Bku',
      serena: 'pMsXgVXv3BLzUgSXRplE',
      adam: 'pNInz6obpgDQGcFmaJgB',
      nicole: 'piTKgcLEGmPE4e6mEKli',
      jessie: 't0jbNlBVZ17f02VDIeMI',
      ryan: 'wViXBPUzp2ZZixB1xQuM',
      sam: 'yoZ06aMxZJJ28mfd3POQ',
      glinda: 'z9fAnlkpzviPz146aGWa',
      mimi: 'zrHiDhphv9ZnVXBqCLjz'
    };
  }
}