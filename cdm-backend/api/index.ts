// api/index.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';

let server: any;

export default async function handler(req: any, res: any) {
  try {
    if (!server) {
      const cookieParser = require('cookie-parser'); // ✅ Works 100% in Vercel

      const app = await NestFactory.create(AppModule, { rawBody: true });
      
      const expressApp = app.getHttpAdapter().getInstance() as any;
      if (typeof expressApp?.set === 'function') {
        expressApp.set('trust proxy', 1);
      }

      app.use(cookieParser()); // ✅ Now guaranteed to be a function
      app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
      app.enableCors({
        origin: [
          /^http:\/\/localhost:3000$/,
          /^http:\/\/localhost:3001$/,
          /^https:\/\/car-deal-marketplace\.vercel\.app$/,
          /^https:\/\/cdm-development-stage\.vercel\.app$/,
        ],
        credentials: true,
      });

      await app.init();
      server = expressApp;
    }

    return server(req, res);
  } catch (err) {
    console.error('Boot error:', err);
    res.statusCode = 500;
    res.end('Internal Server Error');
  }
}
