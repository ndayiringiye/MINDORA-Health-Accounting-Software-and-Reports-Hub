import { Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const id = randomUUID();
  const started = Date.now();
  res.setHeader('X-Request-Id', id);
  res.setHeader('Cache-Control', 'no-store');
  res.on('finish', () => {
    // path only: query strings and bodies are never logged
    const path = req.originalUrl.split('?')[0];
    logger.log(
      `${req.method} ${path} ${res.statusCode} ${Date.now() - started}ms ${id}`,
    );
  });
  next();
}