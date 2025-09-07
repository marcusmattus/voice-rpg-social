import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { McpController } from './mcp.controller';
import { ElevenLabsModule } from '../elevenlabs/elevenlabs.module';

@Module({
  imports: [ConfigModule, ElevenLabsModule],
  controllers: [McpController],
})
export class McpModule {}
