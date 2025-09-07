import { Module } from '@nestjs/common';
import { AnamController } from './anam.controller';
import { AnamService } from './anam.service';
import { ElevenLabsModule } from '../elevenlabs/elevenlabs.module';

@Module({
  imports: [ElevenLabsModule],
  controllers: [AnamController],
  providers: [AnamService],
  exports: [AnamService],
})
export class AnamModule {}