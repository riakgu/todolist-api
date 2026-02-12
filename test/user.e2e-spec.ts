import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import request from 'supertest';

describe('User E2E', () => {
  let app: INestApplication;
  let accessToken: string;

  const testUser = {
    email: `user-test-${Date.now()}@mail.com`,
    name: 'User Test',
    password: 'password123',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send(testUser)
      .expect(201);

    accessToken = res.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/users/me', () => {
    it('should return authenticated user profile', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.email).toBe(testUser.email);
      expect(res.body.data.name).toBe(testUser.name);
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.password).toBeUndefined();
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer()).get('/api/users/me').expect(401);
    });

    it('should fail with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/api/users/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('PATCH /api/users/me', () => {
    it('should update user name', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Updated Name' })
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.name).toBe('Updated Name');
      expect(res.body.data.email).toBe(testUser.email);
    });

    it('should update user email', async () => {
      const newEmail = `updated-${Date.now()}@mail.com`;

      const res = await request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email: newEmail })
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.email).toBe(newEmail);

      testUser.email = newEmail;
    });

    it('should return current user when no changes', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email: testUser.email })
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.email).toBe(testUser.email);
    });

    it('should fail with duplicate email', async () => {
      const otherUser = {
        email: `other-${Date.now()}@mail.com`,
        name: 'Other User',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(otherUser)
        .expect(201);

      const res = await request(app.getHttpServer())
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email: otherUser.email })
        .expect(409);

      expect(res.body.statusCode).toBe(409);
      expect(res.body.message).toBe('Email already exists');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .patch('/api/users/me')
        .send({ name: 'No Auth' })
        .expect(401);
    });
  });

  describe('PATCH /api/users/me/password', () => {
    it('should update password', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          oldPassword: testUser.password,
          newPassword: 'newpassword123',
        })
        .expect(200);

      expect(res.body.statusCode).toBe(200);

      testUser.password = 'newpassword123';
    });

    it('should login with new password', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();

      accessToken = res.body.data.accessToken;
    });

    it('should fail with incorrect old password', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          oldPassword: 'wrongpassword',
          newPassword: 'anotherpassword',
        })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
      expect(res.body.message).toBe('Current password is incorrect');
    });

    it('should fail when new password is same as current', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          oldPassword: testUser.password,
          newPassword: testUser.password,
        })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
      expect(res.body.message).toBe(
        'New password must be different from current password',
      );
    });

    it('should fail with empty old password', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          oldPassword: '',
          newPassword: 'newpassword456',
        })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
      expect(res.body.message).toBe('Validation failed');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .patch('/api/users/me/password')
        .send({
          oldPassword: testUser.password,
          newPassword: 'anotherpassword',
        })
        .expect(401);
    });
  });
});
