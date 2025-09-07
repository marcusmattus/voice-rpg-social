import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VoiceModule } from './voice/voice.module';
import { AnamModule } from './anam/anam.module';
import { ElevenLabsModule } from './elevenlabs/elevenlabs.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    VoiceModule,
    AnamModule,
    ElevenLabsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
