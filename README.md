## Stack usada

- Next.js 14 (App Router + Route Handlers)
- TypeScript
- Tailwind CSS
- PostgreSQL via NeonDB
- Prisma ORM
- OpenAI (modelo `gpt-4o-mini`) 
- JWT (`jsonwebtoken`) 
- Validação de entrada com `zod`

## Modelagem do banco

- `users`: id, name, email (único), password (hash bcrypt), createdAt
- `tasks`: id, title, description, status (enum `PENDING | IN_PROGRESS | DONE`), priority (enum `LOW | MEDIUM | HIGH`), category, userId (FK), createdAt, updatedAt
- `ai_logs`: id, taskId (FK), prompt, response, model, createdAt

Schema completo em [`prisma/schema.prisma`](./prisma/schema.prisma).

### Comando de migration usado

```bash
npx prisma migrate dev --name init
```

```bash
npx prisma db push
```

```sql
-- CreateEnum
CREATE TYPE "TaskStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');

-- CreateEnum
CREATE TYPE "TaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tasks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "priority" "TaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "category" TEXT,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_logs" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_logs" ADD CONSTRAINT "ai_logs_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

## Como rodar o projeto

1. Crie um projeto gratuito em [console.neon.tech](https://console.neon.tech) e copie a connection string.
2. Copie `.env.example` para `.env.local` e preencha:
   - `DATABASE_URL`: a connection string do Neon
   - `OPENAI_API_KEY`: chave da API da OpenAI ([platform.openai.com](https://platform.openai.com))
   - `NEXTAUTH_SECRET`: qualquer string aleatória grande (pode gerar com `openssl rand -hex 32`)
3. Crie também um arquivo `.env` (mesmo conteúdo do `DATABASE_URL`) — é só pro Prisma CLI conseguir rodar as migrations, já que ele não lê `.env.local` sozinho.
4. Instale as dependências (isso já roda `prisma generate` sozinho via `postinstall`) e aplique as migrations:

```bash
npm install
npx prisma migrate deploy
```

5. Suba o projeto:

```bash
npm run dev
```

6. Acesse `http://localhost:3000`. A rota raiz redireciona pra `/login` (ou `/tasks`, se já estiver autenticado).


