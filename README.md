# UniAssist — University Student Portal

A full-stack university student portal built with Next.js 14, TypeScript, Prisma, NextAuth, and OpenAI GPT-4.

## Features

- **Authentication** — Email/password login via NextAuth.js (JWT sessions)
- **Dashboard** — Welcome message, GPA, course stats, and recent announcements
- **Grades** — Full grade table with ECTS credits, letter grades, GPA by year
- **Profile** — Student info, academic standing, ECTS progress
- **AI Chat Widget** — Floating GPT-4 assistant on every page, bilingual (English/Polish)
- **Responsive** — Mobile-friendly with hamburger navigation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js v4 |
| AI | OpenAI GPT-4 (streaming) |
| Deploy | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted, e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com))
- OpenAI API key

### 1. Clone and install

```bash
git clone <repo-url>
cd uniassist
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/uniassist"

# Generate with: openssl rand -base64 32
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI API key
OPENAI_API_KEY="sk-..."
```

### 3. Set up the database

```bash
# Push schema to database
npm run db:push

# Seed with demo data
npm run db:seed
```

This creates:
- 1 student account: `student@uniassist.com` / `password123`
- 8 sample courses with grades
- 3 announcements

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with the demo credentials.

## Project Structure

```
uniassist/
├── app/
│   ├── (auth)/login/          # Login page
│   ├── (dashboard)/           # Protected pages
│   │   ├── layout.tsx         # Sidebar + AI chat wrapper
│   │   ├── dashboard/         # Overview page
│   │   ├── grades/            # Grades table
│   │   └── profile/           # Student profile
│   ├── api/
│   │   ├── auth/[...nextauth] # NextAuth route handler
│   │   └── chat/              # AI chat endpoint (streaming)
│   ├── layout.tsx             # Root layout with SessionProvider
│   └── page.tsx               # Root redirect
├── components/
│   ├── sidebar.tsx            # Nav sidebar (mobile responsive)
│   ├── ai-chat-widget.tsx     # Floating AI chat
│   └── ui/                    # shadcn/ui components
├── lib/
│   ├── auth.ts                # NextAuth config
│   ├── prisma.ts              # Prisma singleton
│   ├── utils.ts               # GPA helpers, cn()
│   └── date-utils.ts          # Date formatting
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Demo data seeder
├── middleware.ts               # Route protection
└── types/next-auth.d.ts       # NextAuth type extensions
```

## Database Commands

```bash
npm run db:push      # Push schema changes (no migration files)
npm run db:migrate   # Create migration files
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
npm run db:generate  # Regenerate Prisma client
```

## Deployment to Vercel

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` — your production PostgreSQL URL
   - `NEXTAUTH_SECRET` — random secret string
   - `NEXTAUTH_URL` — your Vercel deployment URL (e.g. `https://uniassist.vercel.app`)
   - `OPENAI_API_KEY` — your OpenAI key
4. Deploy

After deploy, run the seed manually:
```bash
DATABASE_URL="<prod-url>" npm run db:seed
```

## AI Chat

The `/api/chat` endpoint:
- Requires an active session (401 if not authenticated)
- Uses GPT-4 with a university FAQ system prompt containing 20 hardcoded Q&As
- Returns a streaming text response
- Covers registration, grades, services, campus life, and academic calendar
- Responds in the user's language (Polish or English auto-detected)
- If `OPENAI_API_KEY` is not set, returns a 503 with a clear message

## GPA Scale

| Grade | Points | Range |
|-------|--------|-------|
| A | 4.0 | 90–100% |
| A- | 3.7 | 87–89% |
| B+ | 3.3 | 83–86% |
| B | 3.0 | 80–82% |
| B- | 2.7 | 77–79% |
| C+ | 2.3 | 73–76% |
| C | 2.0 | 70–72% |
| D | 1.0 | 60–69% |
| F | 0.0 | <60% |
