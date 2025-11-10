# Aijentik v1 (Monorepo)

A reference implementation for an industry agent platform:
- **apps/api**: NestJS API + agent orchestration + Prisma
- **apps/web**: Next.js App Router admin & agent UI
- **apps/slack**: Slack bot (Bolt) to interact with agents in Slack
- **packages/agent**: Agent core (planning, tools, memory, router)
- **packages/integrations**: Integration framework + Salesforce & Slack examples
- **packages/shared**: Shared types & utils

## Quick start
1. Install pnpm (or npm/yarn, but configs are for pnpm workspaces).
2. `cp .env.example .env` and fill in values.
3. `docker compose up -d` to start Postgres + Redis.
4. `pnpm i`
5. Generate Prisma client and migrate:
   ```bash
   pnpm --filter @aijentik/api prisma:dev
   ```
6. Start dev:
   ```bash
   pnpm dev
   ```

## Tech
- NestJS (API)
- Next.js 14 (web)
- Prisma + PostgreSQL + pgvector
- Redis (rate limiting / queues)
- OpenAI-compatible LLM provider via env
- OAuth for Salesforce / Slack

## Notes
This is a scaffold with working examples, not a fully hardened production system.

## Salesforce OAuth (demo)
- Set `SF_CLIENT_ID`, `SF_CLIENT_SECRET`, `SF_REDIRECT_URI` in `.env`
- Browse to: `http://localhost:4000/v1/integrations/salesforce/oauth/start?tenantId=demo-tenant`
- Approve, then the credential is stored in DB.

## Ingest sample text (demo)
```bash
curl -X POST http://localhost:4000/v1/ingest/text \
  -H 'Content-Type: application/json' \
  -d '{ "tenantId":"demo-tenant","filename":"ops.txt","text":"Example hospitality SOPs and checklists..." }'
```
