# UniAssist — AI-Powered University Student Portal

A full-stack university student portal built with Next.js 14, TypeScript, PostgreSQL/Prisma, NextAuth.js, and OpenAI GPT-4o-mini. Features a RAG-based AI assistant that answers questions using the student's real academic data.

## Features

- **Dashboard** — Greeting, course cards with photos, upcoming events, announcements
- **My Courses** — All enrolled courses with grades, professors, ECTS, and progress bars
- **Grades** — Full grade table grouped by academic year, ECTS-weighted GPA
- **Calendar** — Interactive monthly calendar with event management
- **Schedule** — Weekly timetable with pixel-based positioning (8:00–16:00)
- **Profile** — Student info, degree progress, academic overview, inline edit form
- **Transcript Request** — Document request form with reference ID and past requests
- **Support** — University department directory with phone, email, and hours
- **AI Assistant** — Always-visible panel powered by GPT-4o-mini with RAG personalisation
- **Notifications** — Bell dropdown with mark-as-read functionality
- **Dark Mode** — System-aware theme toggle (Light / Dark / System)
- **Authentication** — Email/password login via NextAuth.js with JWT sessions
- **Responsive** — Mobile-friendly with hamburger sidebar drawer

## AI Assistant — How RAG Works

The AI assistant at `/api/chat` injects the student's real data into the model's context on every request:

- Grades, letter grades, and ECTS for all courses
- ECTS-weighted GPA and academic standing
- Professor names per course
- Weekly class schedule (days, times, rooms)
- Recent announcements

This means the assistant answers questions like *"what is my GPA?"* or *"who teaches Data Structures?"* with accurate, personalised answers — not generic responses.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router, RSC) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js v4 (Credentials + JWT) |
| AI | OpenAI GPT-4o-mini (streaming, RAG) |
| Theme | next-themes (dark mode) |
| Deploy | Vercel + Neon PostgreSQL |

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database (e.g. [Neon](https://neon.tech))
- OpenAI API key with GPT-4o-mini access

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
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
NEXTAUTH_SECRET="your-32-char-random-secret"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="sk-..."
```

### 3. Set up the database

```bash
npm run db:push    # push schema to PostgreSQL
npm run db:seed    # seed demo data
```

Demo account created by seed:
- **Email:** `student@uniassist.com`
- **Password:** `password123`
- 8 CS courses · 8 grades · 3 announcements

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in.

## Project Structure

```
uniassist/
├── app/
│   ├── (auth)/login/          # Login page
│   ├── (dashboard)/           # Protected pages
│   │   ├── layout.tsx         # 3-column layout: sidebar + main + AI panel
│   │   ├── dashboard/         # Dashboard with course cards and events
│   │   ├── courses/           # My Courses page
│   │   ├── grades/            # Grades table grouped by year
│   │   ├── calendar/          # Interactive calendar
│   │   ├── schedule/          # Weekly timetable
│   │   ├── profile/           # Student profile with edit form
│   │   ├── transcript/        # Document request form
│   │   └── support/           # Department contact directory
│   ├── api/
│   │   ├── auth/[...nextauth] # NextAuth route handler
│   │   ├── chat/              # AI chat with RAG context (streaming)
│   │   └── user/              # Profile PATCH endpoint
│   ├── globals.css            # Tailwind + CSS variables (light + dark)
│   ├── layout.tsx             # Root layout with Providers
│   ├── page.tsx               # Root redirect
│   └── providers.tsx          # SessionProvider + ThemeProvider
├── components/
│   ├── sidebar.tsx            # Nav sidebar with mobile drawer
│   ├── top-navbar.tsx         # Search, theme toggle, notifications, user
│   ├── ai-chat-panel.tsx      # Always-visible AI assistant panel
│   ├── ai-chat-widget.tsx     # Floating chat widget (mobile fallback)
│   ├── profile-edit-dialog.tsx # Profile edit modal
│   └── ui/                    # shadcn/ui components
├── lib/
│   ├── auth.ts                # NextAuth config (Credentials + JWT)
│   ├── prisma.ts              # Prisma singleton
│   ├── utils.ts               # calculateGPA, gradeToLetter, cn()
│   └── date-utils.ts          # formatDistanceToNow
├── prisma/
│   ├── schema.prisma          # 5 models: User, Course, Grade, Announcement, ChatMessage
│   └── seed.ts                # Demo data (8 courses, 1 student, 8 grades)
├── middleware.ts               # Route protection via withAuth
└── types/next-auth.d.ts       # Session type extensions (id, studentId, program)
```

## Database Commands

```bash
npm run db:push      # sync schema to database
npm run db:seed      # seed demo data
npm run db:studio    # open Prisma Studio
npm run db:generate  # regenerate Prisma client
npm run db:migrate   # create migration files
```

## Deployment

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add environment variables: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `OPENAI_API_KEY`
4. Deploy — Vercel auto-detects Next.js

After first deploy, seed the production database:
```bash
DATABASE_URL="<prod-url>" npm run db:seed
```

## GPA Scale (4.0)

| Letter | Points |
|--------|--------|
| A | 4.0 |
| A- | 3.7 |
| B+ | 3.3 |
| B | 3.0 |
| B- | 2.7 |
| C+ | 2.3 |
| C | 2.0 |
| D | 1.0 |
| F | 0.0 |

GPA is ECTS-weighted: `sum(grade × ects) / sum(ects)`
