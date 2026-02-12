import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import request from 'supertest';

describe('Todo E2E', () => {
  let app: INestApplication;
  let accessToken: string;
  let todoId: number;

  const testUser = {
    email: `todo-test-${Date.now()}@mail.com`,
    name: 'Todo Test User',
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

  describe('POST /api/todos', () => {
    it('should create a todo with required fields only', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'My first todo' })
        .expect(201);

      expect(res.body.statusCode).toBe(201);
      expect(res.body.message).toBe('Todo created');
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.title).toBe('My first todo');
      expect(res.body.data.completed).toBe(false);
      expect(res.body.data.priority).toBe('MEDIUM');
      expect(res.body.data.description).toBeNull();
      expect(res.body.data.due_date).toBeNull();

      todoId = res.body.data.id;
    });

    it('should create a todo with all fields', async () => {
      const dueDate = new Date('2026-12-31T00:00:00.000Z').toISOString();

      const res = await request(app.getHttpServer())
        .post('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Full todo',
          description: 'A detailed description',
          completed: true,
          priority: 'HIGH',
          due_date: dueDate,
        })
        .expect(201);

      expect(res.body.statusCode).toBe(201);
      expect(res.body.data.title).toBe('Full todo');
      expect(res.body.data.description).toBe('A detailed description');
      expect(res.body.data.completed).toBe(true);
      expect(res.body.data.priority).toBe('HIGH');
      expect(res.body.data.due_date).toBeDefined();
    });

    it('should fail without title', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ description: 'No title' })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
      expect(res.body.message).toBe('Validation failed');
    });

    it('should fail with invalid priority', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'Bad priority', priority: 'INVALID' })
        .expect(400);

      expect(res.body.statusCode).toBe(400);
      expect(res.body.message).toBe('Validation failed');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .post('/api/todos')
        .send({ title: 'No auth' })
        .expect(401);
    });
  });

  describe('GET /api/todos/:id', () => {
    it('should return a todo by id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.data.id).toBe(todoId);
      expect(res.body.data.title).toBe('My first todo');
    });

    it('should fail with non-existent id', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos/999999')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(res.body.statusCode).toBe(404);
      expect(res.body.message).toBe('Todo not found');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .get(`/api/todos/${todoId}`)
        .expect(401);
    });
  });

  describe('GET /api/todos', () => {
    it('should return paginated todos', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.totalElements).toBeGreaterThanOrEqual(2);
    });

    it('should respect page and size params', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?page=1&size=1')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.length).toBe(1);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.size).toBe(1);
      expect(res.body.pagination.totalPages).toBeGreaterThanOrEqual(2);
    });

    it('should return empty for out-of-range page', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?page=999')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data).toEqual([]);
      expect(res.body.pagination.last).toBe(true);
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer()).get('/api/todos').expect(401);
    });

    it('should filter by search query', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?search=first')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      res.body.data.forEach((todo: any) => {
        expect(todo.title.toLowerCase()).toContain('first');
      });
    });

    it('should return empty for non-matching search', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?search=nonexistenttodo')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.data).toEqual([]);
    });

    it('should filter by completed status', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?completed=true')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      res.body.data.forEach((todo: any) => {
        expect(todo.completed).toBe(true);
      });
    });

    it('should filter by priority', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?priority=HIGH')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      res.body.data.forEach((todo: any) => {
        expect(todo.priority).toBe('HIGH');
      });
    });

    it('should combine search and filters', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos?search=full&priority=HIGH&completed=true')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      res.body.data.forEach((todo: any) => {
        expect(todo.title.toLowerCase()).toContain('full');
        expect(todo.priority).toBe('HIGH');
        expect(todo.completed).toBe(true);
      });
    });
  });

  describe('PUT /api/todos/:id', () => {
    it('should update a todo', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Updated title',
          description: 'Updated description',
          completed: true,
          priority: 'LOW',
        })
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.message).toBe('Todo updated');
      expect(res.body.data.title).toBe('Updated title');
      expect(res.body.data.description).toBe('Updated description');
      expect(res.body.data.completed).toBe(true);
      expect(res.body.data.priority).toBe('LOW');
    });

    it('should fail with non-existent id', async () => {
      const res = await request(app.getHttpServer())
        .put('/api/todos/999999')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'Does not exist' })
        .expect(404);

      expect(res.body.statusCode).toBe(404);
      expect(res.body.message).toBe('Todo not found');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .put(`/api/todos/${todoId}`)
        .send({ title: 'No auth' })
        .expect(401);
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('should delete a todo', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.statusCode).toBe(200);
      expect(res.body.message).toBe('Todo has been deleted');
    });

    it('should fail when deleting already deleted todo', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(res.body.statusCode).toBe(404);
      expect(res.body.message).toBe('Todo not found');
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .delete(`/api/todos/${todoId}`)
        .expect(401);
    });
  });

  describe('Cross-user isolation', () => {
    let otherAccessToken: string;
    let isolatedTodoId: number;

    beforeAll(async () => {
      const todoRes = await request(app.getHttpServer())
        .post('/api/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'Private todo' })
        .expect(201);

      isolatedTodoId = todoRes.body.data.id;

      const otherUser = {
        email: `other-todo-${Date.now()}@mail.com`,
        name: 'Other User',
        password: 'password123',
      };

      const authRes = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(otherUser)
        .expect(201);

      otherAccessToken = authRes.body.data.accessToken;
    });

    it('should not allow another user to view the todo', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/todos/${isolatedTodoId}`)
        .set('Authorization', `Bearer ${otherAccessToken}`)
        .expect(404);

      expect(res.body.statusCode).toBe(404);
    });

    it('should not allow another user to update the todo', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/todos/${isolatedTodoId}`)
        .set('Authorization', `Bearer ${otherAccessToken}`)
        .send({ title: 'Hacked' })
        .expect(404);

      expect(res.body.statusCode).toBe(404);
    });

    it('should not allow another user to delete the todo', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/todos/${isolatedTodoId}`)
        .set('Authorization', `Bearer ${otherAccessToken}`)
        .expect(404);

      expect(res.body.statusCode).toBe(404);
    });

    it('should not list other user todos', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/todos')
        .set('Authorization', `Bearer ${otherAccessToken}`)
        .expect(200);

      const ids = res.body.data.map((t: any) => t.id);
      expect(ids).not.toContain(isolatedTodoId);
    });
  });
});
