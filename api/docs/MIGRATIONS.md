# 📜 Migration Guide for Perago EMS API

## Table of Contents
1. [What are Migrations?](#what-are-migrations)
2. [Why Use Migrations?](#why-use-migrations)
3. [How Migrations Work in this Project](#how-migrations-work-in-this-project)
4. [Setup Overview (already done)](#setup-overview-already-done)
5. [Developer Workflow](#developer-workflow)
6. [System Perspective](#system-perspective)
7. [Common Commands](#common-commands)
8. [Best Practices & Tips](#best-practices--tips)
9. [Troubleshooting](#troubleshooting)
10. [Further Reading](#further-reading)

---

### What are Migrations?
Migrations are version‑controlled scripts that describe **incremental changes to the database schema** (tables, columns, indexes, constraints, etc.). Each migration represents a single point in time, allowing you to move the database **forward** (`run`) or **backward** (`revert`).

### Why Use Migrations?
- **Reliability** – Guarantees that every environment (dev, test, staging, prod) has the same schema.
- **History** – You can see when and why a column was added/removed.
- **Rollback** – If a change breaks production, you can revert safely.
- **Collaboration** – Teams can work on separate features without stepping on each other's DB changes.
- **CI/CD Friendly** – Automated pipelines can execute migrations as part of deployment.

### How Migrations Work in this Project
1. **TypeORM CLI** reads the configuration from `src/data-source.ts`.
2. The CLI compares the **current database schema** with the **metadata of entities**.
3. When you generate a migration, TypeORM creates a **TypeScript file** in `src/migrations/` containing `up` and `down` methods:
   ```ts
   export class Init1660000000000 implements MigrationInterface {
     async up(queryRunner: QueryRunner) { /* create tables */ }
     async down(queryRunner: QueryRunner) { /* drop tables */ }
   }
   ```
4. **Migrations are NOT auto‑applied on startup.** `migrationsRun` is set to `false` in `AppModule`, so the developer must explicitly run `pnpm --filter ./api run migration:run` to apply pending migrations.
5. The `synchronize: false` flag disables auto‑schema sync – migrations become the **single source of truth**.

### Setup Overview (already done)
- **Data source** (`src/data-source.ts`) – defines connection, entities, migration folder, and disables sync.
- **AppModule** – imports `TypeOrmModule.forRootAsync` with `migrationsRun: false` (manual migration only) and points to the same folder.
- **Package scripts** – Added TypeORM CLI helpers:
  ```json
  "typeorm": "ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js",
  "migration:generate": "npm run typeorm -- migration:generate src/migrations/Init -d src/data-source.ts",
  "migration:run": "npm run typeorm -- migration:run -d src/data-source.ts",
  "migration:revert": "npm run typeorm -- migration:revert -d src/data-source.ts",
  "migration:show": "npm run typeorm -- migration:show -d src/data-source.ts"
  ```

### Developer Workflow

> ⚠️ **Migrations are manual.** The server will NOT apply migrations on restart. You must run them yourself.

1. **Create/modify entities** (e.g., add a new column to `UserEntity`).
2. **Generate a migration**:
   ```bash
   pnpm --filter ./api run migration:generate src/migrations/AddEmailToUser -d src/data-source.ts
   ```
   *The CLI will scaffold `up`/`down` based on the diff.*
3. **Review & adjust** the generated file – sometimes manual tweaks are needed (especially for complex data migrations).
4. **Run the migration manually** to apply it:
   ```bash
   pnpm --filter ./api run migration:run
   ```
5. **Verify** – Start/restart the dev server and confirm the app works with the new schema.
6. If something goes wrong, **revert**:
   ```bash
   pnpm --filter ./api run migration:revert
   ```
7. **Commit the migration file** alongside the entity changes.
8. **Push** – CI/CD pipelines should include `pnpm --filter ./api run migration:run` as a deployment step.

### System Perspective
- **Startup**: Nest loads `AppModule`. TypeORM initialises the connection but does **NOT** run migrations automatically (`migrationsRun: false`). The app connects to whatever schema currently exists.
- **Manual migration**: When a developer runs `pnpm --filter ./api run migration:run`, the TypeORM CLI checks the `migrations` table, finds pending migration files, and sequentially executes each `up` method.
- **Rollback**: When `migration:revert` is called, TypeORM reads the latest executed migration, runs its `down` method, and removes the entry from the `migrations` table.
- **Idempotency**: Migrations are executed only once; the `migrations` table tracks which ones have run.
- **Important**: If you pull new code containing a migration file, you must run `pnpm --filter ./api run migration:run` before starting the server, otherwise the app will attempt to use a schema that doesn't match the entities.

### Common Commands
| Command | What it does |
|---------|--------------|
| `pnpm run migration:generate src/migrations/Name -d src/data-source.ts` | Scaffold a new migration based on entity changes |
| `pnpm run migration:run` | Apply all pending migrations |
| `pnpm run migration:revert` | Undo the last executed migration |
| `pnpm run migration:show` | List migrations and their execution status |
| `pnpm run typeorm schema:log -d src/data-source.ts` | Show raw SQL that would be executed (useful for debugging) |

### Best Practices & Tips
- **One migration per logical change** – keep them small and focused.
- **Never edit a migration after it’s been committed** to a shared repo; create a new one instead.
- **Add tests** for data‑migration scripts if they transform existing rows.
- **Version control** – always commit migration files; they are part of the codebase.
- **Use descriptive names** (`AddUserProfileImage`, `RemoveObsoleteColumn`).
- **Avoid heavy data loops** in migrations; prefer pure SQL for bulk updates.
- **Run migrations in a fresh environment** (e.g., Docker DB) to ensure they work from an empty state.

### Troubleshooting
- **“Unable to connect to the database”** – Verify `DATABASE_URL` and SSL settings in `.env`.
- **“Migration already executed”** – Ensure you didn’t manually edit the migration filename; timestamps must be unique.
- **Schema mismatch after a migration** – Run `pnpm run typeorm schema:log -d src/data-source.ts` to see the diff.
- **Rollback fails** – Check the `down` method; it must exactly reverse the `up` actions.

### Further Reading
- TypeORM Migration Docs: https://typeorm.io/migrations
- NestJS + TypeORM guide: https://docs.nestjs.com/techniques/database
- Database versioning concepts: https://martinfowler.com/articles/continuousIntegration.html#DatabaseVersioning

---

*This guide was generated to help developers understand and use the migration system in the Perago EMS API.*
