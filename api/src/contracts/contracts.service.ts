import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ContractsService {
  constructor(private readonly config: ConfigService) {}

  getContracts() {
    return {
      VoiceID721: this.config.get<string>('CONTRACT_VOICEID721') || '',
      GamiXPBridge: this.config.get<string>('CONTRACT_GAMIXPBRIDGE') || '',
      network: this.config.get<string>('CHAIN_NETWORK') || 'base-sepolia',
    };
  }
}
