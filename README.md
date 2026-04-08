# SkillSwap — Peer-to-Peer Skill Exchange Platform

A full-stack skill exchange platform for college students with AI-powered matching.

## Tech Stack

- **Frontend**: React (Vite) + Tailwind CSS v3 + Framer Motion + Lucide React + Recharts
- **Backend**: FastAPI (Python)
- **Database + Auth**: Supabase (PostgreSQL + pgvector)
- **AI**: Google Gemini API (embeddings + match explanations)

## Quick Start

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run this SQL in the SQL Editor:

```sql
create extension if not exists vector;

create table users (
  id uuid references auth.users primary key,
  name text,
  year text,
  branch text,
  bio text,
  credibility_score integer default 0,
  github text,
  linkedin text,
  teach_embedding vector(768),
  learn_embedding vector(768),
  created_at timestamptz default now()
);

create table skills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references users(id),
  skill_name text,
  category text,
  type text check (type in ('teach','learn')),
  created_at timestamptz default now()
);

create table sessions (
  id uuid default gen_random_uuid() primary key,
  requester_id uuid references users(id),
  receiver_id uuid references users(id),
  skill_focus text,
  status text default 'pending' check (status in ('pending','accepted','declined','completed')),
  rating integer check (rating between 1 and 5),
  created_at timestamptz default now()
);

create table matches (
  id uuid default gen_random_uuid() primary key,
  user_a uuid references users(id),
  user_b uuid references users(id),
  score integer,
  explanation text,
  created_at timestamptz default now()
);

create table messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid not null references users(id) on delete cascade,
  receiver_id uuid not null references users(id) on delete cascade,
  content text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table messages enable row level security;

create policy "Users can view their own messages" on messages
  for select using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can insert their own messages" on messages
  for insert with check (auth.uid() = sender_id);

-- Optional: pgvector similarity search function
create or replace function match_users(query_embedding vector(768), match_user_id uuid, match_count int)
returns table (id uuid, name text, year text, branch text, credibility_score int, similarity float)
language plpgsql
as $$
begin
  return query
  select
    u.id, u.name, u.year, u.branch, u.credibility_score,
    1 - (u.teach_embedding <=> query_embedding) as similarity
  from users u
  where u.id != match_user_id
    and u.teach_embedding is not null
  order by u.teach_embedding <=> query_embedding
  limit match_count;
end;
$$;
```

3. Enable Realtime for the `sessions` table in the Supabase dashboard.
4. Create the chat messages table and enable realtime for it.

   - In the Supabase SQL Editor, run the `messages` table SQL from `database/messages.sql`.
   - Then enable Realtime for the `messages` table.

### 2. Configure Environment Variables

**Frontend** (`.env` in project root):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:8000
```

**Backend** (`backend/.env`):
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-api-key
```

### 3. Start Frontend

```bash
npm install
npm run dev
```

### 4. Start Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Features

- 🎯 AI-powered skill matching using Gemini embeddings
- 🔄 Peer-to-peer session requests with real-time updates
- 📊 Campus leaderboard and trending skills
- 🎨 Premium glassmorphism UI with animations
- 📱 Fully responsive (mobile-first)
- ⚡ Live credibility scoring system
