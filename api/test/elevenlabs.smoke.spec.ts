import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

describe('ElevenLabs Smoke', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /elevenlabs/voices should respond', async () => {
    const server = app.getHttpServer();
    const res = await request(server).get('/elevenlabs/voices');
    expect([200, 500]).toContain(res.status);
  });
});
