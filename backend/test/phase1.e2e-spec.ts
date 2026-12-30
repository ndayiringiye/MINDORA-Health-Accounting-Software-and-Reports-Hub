import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { RoleName } from '@prisma/client';
import { createHmac } from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { UsersService } from '../src/users/users.service';

describe('Phase 1 checks', () => {
  let app: INestApplication;
  let users: UsersService;
  const run = Date.now();
  const password = `Test-Passw0rd!${run}`;
  const email = (name: string) => `${name}.${run}@example.com`;
  const nobody = null as unknown as string;
  const ids: string[] = [];
  let access = '';
  let workerId = '';
  const http = () => request(app.getHttpServer());
  const login = (name: string, pass = password) =>
    http().post('/auth/login').send({ email: email(name), password: pass });
  const register = (token: string, name: string, role: RoleName) =>
    http()
      .post('/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ name, email: email(name), password, role });

  beforeAll(async () => {
    const ref = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = ref.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
    users = app.get(UsersService, { strict: false });
    const admin: any = await users.create(
      { name: 'admin', email: email('admin'), password, role: RoleName.admin },
      nobody,
    );
    ids.push(admin.id);
  }, 30000);

  afterAll(async () => {
    for (const id of [...ids].reverse()) {
      await users?.deactivate(id, nobody).catch(() => undefined);
    }
    await app?.close();
  });

  it('1. admin gets access and refresh tokens', async () => {
    const res = await login('admin').expect(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    access = res.body.accessToken;
  });

  it('2. admin reads company settings', () =>
    http().get('/settings').set('Authorization', `Bearer ${access}`).expect(200));

  it('3. admin registers a worker', async () => {
    const res = await register(access, 'worker', RoleName.sales).expect(201);
    workerId = res.body.id;
    ids.push(workerId);
  });

  it('4. viewer cannot register anyone', async () => {
    const created = await register(access, 'viewer', RoleName.viewer).expect(201);
    ids.push(created.body.id);
    const res = await login('viewer').expect(200);
    await register(res.body.accessToken, 'blocked', RoleName.sales).expect(403);
  });

  it('5. audit log lists the registration', async () => {
    const res = await http()
      .get(`/audit-logs?entityId=${workerId}`)
      .set('Authorization', `Bearer ${access}`)
      .expect(200);
    expect(JSON.stringify(res.body)).toContain(workerId);
  });

  it('6. wrong password is rejected', () => login('admin', 'wrong-password').expect(401));

  it('7. inactive user cannot log in', async () => {
    await http()
      .delete(`/users/${workerId}`)
      .set('Authorization', `Bearer ${access}`)
      .expect(200);
    await login('worker').expect(401);
  });

  it('8. duplicate email is rejected', () =>
    register(access, 'viewer', RoleName.viewer).expect(409));

  it('9. expired access token is rejected', () => {
    const [header, body] = access.split('.');
    const now = Math.floor(Date.now() / 1000);
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    const old = Buffer.from(
      JSON.stringify({ ...payload, iat: now - 120, exp: now - 60 }),
    ).toString('base64url');
    const signature = createHmac('sha256', process.env.JWT_ACCESS_SECRET as string)
      .update(`${header}.${old}`)
      .digest('base64url');
    return http()
      .get('/auth/me')
      .set('Authorization', `Bearer ${header}.${old}.${signature}`)
      .expect(401);
  });
});
