import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.enableCors({
    origin: [
      /^http:\/\/localhost:3000$/,
      /^http:\/\/localhost:3001$/,
      /^http:\/\/localhost:4000$/,
      /^https:\/\/car-deal-marketplace\.vercel\.app$/,
      /^https:\/\/cdm-development-stage\.vercel\.app$/,
      /^https:\/\/cardealmarketplace\.com$/,
      /^https:\/\/www\.cardealmarketplace\.com$/,
      /^https:\/\/www\.cdm-mono-repo-frontend\.vercel\.app$/,
    ],
    credentials: true,
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 Backend server running on http://0.0.0.0:${port}`);
}

// ✅ ONLY run bootstrap() when NOT on Vercel
if (!process.env.VERCEL) {
  bootstrap();
}