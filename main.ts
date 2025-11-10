import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app.module';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.use(express.json({ limit: '2mb' }));
  const port = process.env.API_PORT || 4000;
  await app.listen(port as number);
  console.log(`API listening on http://localhost:${port}`);
}
bootstrap();