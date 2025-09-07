import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { VoiceService } from './voice.service';

@Controller('voice')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post('enroll')
  async enrollVoice(@Body() enrollmentData: {
    walletAddress: string;
    recordings: string[];
    passphrase: string;
  }) {
    try {
      const { walletAddress, recordings, passphrase } = enrollmentData;

      if (!walletAddress || !recordings || recordings.length !== 3 || !passphrase) {
        throw new BadRequestException('Invalid enrollment data');
      }

      const result = await this.voiceService.enrollVoice(
        walletAddress,
        recordings,
        passphrase
      );

      return {
        success: true,
        voiceId: result.voiceId,
        tokenId: result.tokenId,
        message: 'Voice enrollment completed successfully'
      };
    } catch (error) {
      console.error('Voice enrollment error:', error);
      throw new InternalServerErrorException('Voice enrollment failed');
    }
  }

  @Post('verify')
  async verifyVoice(@Body() verificationData: {
    walletAddress: string;
    recording: string;
    passphrase: string;
  }) {
    try {
      const { walletAddress, recording, passphrase } = verificationData;

      if (!walletAddress || !recording || !passphrase) {
        throw new BadRequestException('Invalid verification data');
      }

      const result = await this.voiceService.verifyVoice(
        walletAddress,
        recording,
        passphrase
      );

      return {
        success: result.isValid,
        confidence: result.confidence,
        message: result.isValid ? 'Voice verified successfully' : 'Voice verification failed'
      };
    } catch (error) {
      console.error('Voice verification error:', error);
      throw new InternalServerErrorException('Voice verification failed');
    }
  }
}