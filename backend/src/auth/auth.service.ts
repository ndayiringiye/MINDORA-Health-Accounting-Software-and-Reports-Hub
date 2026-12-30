import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginAttemptsService } from './login-attempts.service';
import { hashPassword, verifyPassword } from './password';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');
@Injectable()
export class AuthService {
  // Used when the email is unknown, so both cases take the same time
  private readonly dummyHash = hashPassword(randomBytes(32).toString('hex'));
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly audit: AuditService,
    private readonly attempts: LoginAttemptsService,
  ) {}
  async login(email: string, password: string, ip: string) {
    const key = `${email}|${ip}`;
    this.attempts.assertAllowed(key);
    const user = await this.prisma.user.findUnique({ where: { email } });
    const valid = await verifyPassword(
      user?.passwordHash ?? (await this.dummyHash),
      password,
    );
    if (!user || !valid || !user.isActive) {
      this.attempts.fail(key);
      await this.audit.log({
        userId: user?.id,
        action: 'login_failed',
        entity: 'auth',
        entityId: email,
        after: { ip },
      });
      throw new UnauthorizedException('Invalid email or password');
    }

    this.attempts.clear(key);
    await this.prisma.refreshToken.deleteMany({
      where: { userId: user.id, expiresAt: { lt: new Date() } },
    });
    const sessionId = randomUUID();
    const refreshToken = this.newRefreshToken(sessionId);
    await this.prisma.refreshToken.create({
      data: {
        id: sessionId,
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + SESSION_MS),
      },
    });
    await this.audit.log({
      userId: user.id,
      action: 'login',
      entity: 'auth',
      entityId: user.id,
      after: { ip },
    });
    return this.tokens(user.id, sessionId, refreshToken);
  }

  async refresh(token: string) {
    const [sessionId] = token.split('.');
    const session = await this.prisma.refreshToken.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });
    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      throw new UnauthorizedException('Session expired');
    }
    // An old token for a live session means it was copied: end the session
    if (session.tokenHash !== sha256(token)) {
      await this.prisma.refreshToken.deleteMany({ where: { id: sessionId } });
      await this.audit.log({
        userId: session.userId,
        action: 'refresh_token_reuse',
        entity: 'auth',
        entityId: session.userId,
      });
      throw new UnauthorizedException('Session expired');
    }

    const next = this.newRefreshToken(sessionId);
    const rotated = await this.prisma.refreshToken.updateMany({
      where: { id: sessionId, tokenHash: session.tokenHash },
      data: { tokenHash: sha256(next) },
    });
    if (rotated.count !== 1) {
      throw new UnauthorizedException('Session expired');
    }
    return this.tokens(session.userId, sessionId, next);
  }

  async logout(token: string): Promise<void> {
    const [sessionId] = token.split('.');
    await this.prisma.refreshToken.deleteMany({
      where: { id: sessionId, tokenHash: sha256(token) },
    });
  }

  private newRefreshToken(sessionId: string): string {
    return `${sessionId}.${randomBytes(32).toString('base64url')}`;
  }

  private async tokens(
    userId: string,
    sessionId: string,
    refreshToken: string,
  ) {
    const accessToken = await this.jwt.signAsync({
      sub: userId,
      sid: sessionId,
    });
    return { accessToken, refreshToken, expiresIn: 900 };
  }
}