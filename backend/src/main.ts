import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { join } from 'path';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  const webRoot = join(__dirname, '..', 'public');

  // Production builds place the Angular app here. Keeping the API and UI on
  // one origin lets the frontend continue to use its relative `/api` URL.
  app.useStaticAssets(webRoot);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors({ origin: true, credentials: true });

  // This is deliberately added before Nest initializes its router. It catches
  // client-side Angular routes while the negative lookahead leaves /api/* for
  // the Nest controllers that are registered during app.listen().
  app
    .getHttpAdapter()
    .getInstance()
    .get(/^\/(?!api(?:\/|$)).*/, (_request: Request, response: Response) => {
      response.sendFile('index.html', { root: webRoot });
    });

  await app.listen(Number(process.env.PORT ?? 3000));
  console.log(`RGB prototype API listening on ${process.env.PORT ?? 3000}`);
}
  
void bootstrap();
