import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto-js';

@Injectable()
export class VoiceService {
  private inMemoryUsers = new Map<string, any>();

  constructor(private configService: ConfigService) {}

  async enrollVoice(
    walletAddress: string,
    recordings: string[],
    passphrase: string
  ): Promise<{ voiceId: string; tokenId: string }> {
    // Demo mode: Use in-memory storage instead of database
    const isDemoMode = this.configService.get('DEMO_MODE') === 'true';
    
    if (isDemoMode) {
      // Generate voice embedding (simplified for demo)
      const voiceEmbedding = this.generateVoiceEmbedding(recordings, passphrase);
      const voiceId = crypto.SHA256(voiceEmbedding + walletAddress).toString();
      const mockTokenId = `token_${Date.now()}`;

      // Store in memory for demo
      this.inMemoryUsers.set(walletAddress, {
        walletAddress,
        username: `user_${walletAddress.slice(0, 8)}`,
        voiceEmbedding,
        voiceIdTokenId: voiceId,
        enrolled: true,
        enrolledAt: new Date()
      });

      return { voiceId, tokenId: mockTokenId };
    }

    // Production database logic would go here
    throw new Error('Database required for production mode');
  }

  async verifyVoice(
    walletAddress: string,
    recording: string,
    passphrase: string
  ): Promise<{ isValid: boolean; confidence: number }> {
    const user = await this.userRepository.findOne({
      where: { walletAddress }
    });

    if (!user || !user.voiceEmbedding) {
      return { isValid: false, confidence: 0 };
    }

    // Generate embedding for verification recording
    const verificationEmbedding = this.generateVoiceEmbedding([recording], passphrase);
    
    // Compare embeddings (simplified similarity check)
    const similarity = this.calculateSimilarity(user.voiceEmbedding, verificationEmbedding);
    const confidence = similarity;
    const isValid = similarity > 0.8; // 80% threshold

    return { isValid, confidence };
  }

  private generateVoiceEmbedding(recordings: string[], passphrase: string): string {
    // Simplified voice embedding generation for MVP
    // In production, this would use actual voice processing ML models
    const combinedData = recordings.join('') + passphrase;
    
    // Generate a hash that simulates voice features
    const embedding = crypto.SHA256(combinedData).toString();
    
    // Add some randomness to simulate unique voice characteristics
    const timestamp = Date.now().toString();
    const finalEmbedding = crypto.SHA256(embedding + timestamp).toString();
    
    return finalEmbedding;
  }

  private calculateSimilarity(embedding1: string, embedding2: string): number {
    // Simplified similarity calculation
    // In production, this would use vector similarity (cosine similarity, etc.)
    
    if (embedding1 === embedding2) return 1.0;
    
    // Calculate character-level similarity
    let matches = 0;
    const minLength = Math.min(embedding1.length, embedding2.length);
    
    for (let i = 0; i < minLength; i++) {
      if (embedding1[i] === embedding2[i]) {
        matches++;
      }
    }
    
    return matches / Math.max(embedding1.length, embedding2.length);
  }

  async getUserByVoiceId(voiceId: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { voiceIdTokenId: voiceId }
    });
  }
}