# Todolist API

## Overview
A RESTful API for managing todos with user authentication, built with NestJS and TypeScript.

### Built With
[![NestJS][NestJS]][NestJS-url] [![TypeScript][TypeScript]][TypeScript-url] [![Prisma][Prisma]][Prisma-url] [![PostgreSQL][PostgreSQL]][PostgreSQL-url] [![Redis][Redis]][Redis-url] [![JWT][JWT]][JWT-url]


## Architecture Pattern

The codebase is organized by **feature modules** rather than by technical layer. Instead of grouping all controllers, services, and repositories into separate folders, each feature (auth, todo, user) lives in its own module with everything it needs. This keeps related code together, making it easier to navigate and maintain as the project grows. A **Repository layer** is used to abstract database access from the service, keeping business logic separate and making testing easier.

```
src/
├── auth/        → Authentication (register, login, refresh, logout)
├── todo/        → Todo CRUD with search & filtering
├── user/        → User profile & password management
└── common/      → Shared infrastructure (Prisma, Redis, filters, pipes)
```

Within each module, the code follows a **3-layer pattern**:

```
Controller (HTTP)  →  Service (Business Logic)  →  Repository (Data Access)
```

## Documentation

You can explore and test the API using the Postman collection below:

[![Postman][Postman]][Postman-url]


## Getting Started

### Prerequisites
* Node.js >= v24
* PostgreSQL >= v18
* Redis >= v8

### Installation

1. Clone the repository
   ```sh
   git clone https://github.com/riakgu/todolist-api.git
   cd todolist-api
   ```

2. Install dependencies
   ```sh
   npm install
   ```

3. Set up environment variables
   ```sh
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```env
   # Database
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todolist"
   
   # Redis
   REDIS_URL="redis://localhost:6379"
   
   # JWT
   JWT_ACCESS_SECRET=your-access-secret
   JWT_REFRESH_SECRET=your-refresh-secret
   JWT_ACCESS_EXPIRE=15m
   JWT_REFRESH_EXPIRE=7d
   ```

4. Set up database
   ```sh
   npx prisma generate
   npx prisma migrate dev
   ```

5. Start the application
   ```sh
   npm run start:dev
   ```


## Running Tests

```sh
npm run test:e2e
```

[NestJS]: https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white
[NestJS-url]: https://nestjs.com/
[TypeScript]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Prisma]: https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white
[Prisma-url]: https://www.prisma.io/
[PostgreSQL]: https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white
[PostgreSQL-url]: https://www.postgresql.org/
[Redis]: https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white
[Redis-url]: https://redis.io/
[JWT]: https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white
[JWT-url]: https://jwt.io/
[Postman]: https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=Postman&logoColor=white
[Postman-url]: https://documenter.getpostman.com/view/29055658/2sBXcBmMCC
