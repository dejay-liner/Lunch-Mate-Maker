# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

Current product: **Lunch Mate** — a friendly app to organize and join lunch meetups (browse upcoming lunches, create invitations, join/leave, host dashboard stats).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TanStack Query, Wouter, Tailwind, shadcn/ui

## Artifacts

- `artifacts/lunch-mate` — main React + Vite frontend at `/`
- `artifacts/api-server` — Express API at `/api`
- `artifacts/mockup-sandbox` — design canvas

## Domain model

- `lunches` — id, hostName, title, restaurant, cuisine, city, address, scheduledAt, maxParticipants, notes, createdAt
- `participants` — id, lunchId (FK, cascade), name, joinedAt

## Endpoints

- `GET /api/lunches?cuisine=&city=` — list upcoming lunches
- `POST /api/lunches` — create a lunch
- `GET /api/lunches/stats` — dashboard summary (counts, popular cuisines, next lunch)
- `GET /api/lunches/:id` — lunch detail with participants
- `DELETE /api/lunches/:id` — cancel a lunch
- `POST /api/lunches/:id/join` — join (transactional with row lock to prevent oversubscription)
- `DELETE /api/lunches/:id/participants/:participantId` — leave

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed example lunches
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
