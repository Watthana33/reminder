-- =====================================================================
-- Reminder App — Supabase Schema Setup (Schema: reminder)
-- วิธีใช้: ก๊อปปี้โค้ดทั้งหมดนี้ไปวางใน Supabase -> SQL Editor -> กด Run
-- ปลอดภัย 100%: ไม่กระทบกับตารางเดิมใน schema "public" ของโปรเจกต์ Dashboard
-- =====================================================================

-- 1. สร้าง Schema แยกเฉพาะของแอป Reminder
create schema if not exists reminder;

-- 2. กำหนดสิทธิ์ให้ Supabase API (anon / authenticated) เข้าถึง Schema "reminder" ได้
grant usage on schema reminder to anon, authenticated, service_role;

-- 3. สร้างตารางเก็บข้อมูลบอร์ดทั้งหมดของ Reminder
create table if not exists reminder.boards (
  id text primary key,
  title text not null,
  category text not null default 'General',
  icon text not null default 'sparkles',
  header_thumb text,
  layout text not null default 'clean-cover',
  cover_overlay_title text,
  cover_overlay_subtitle text,
  character_image text,
  updated_at text not null default 'Updated now',
  items jsonb not null default '[]'::jsonb,
  checklist jsonb not null default '[]'::jsonb,
  collaborators jsonb not null default '[]'::jsonb,
  extra_collaborator_count integer default 0,
  pinned boolean not null default false,
  starred boolean not null default false,
  shared boolean not null default false,
  archived boolean not null default false,
  trashed boolean not null default false,
  base_item_count_offset integer default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. มอบสิทธิ์อ่าน/เขียนตารางใน Schema "reminder"
grant all on all tables in schema reminder to anon, authenticated, service_role;
grant all on all sequences in schema reminder to anon, authenticated, service_role;

alter default privileges in schema reminder
grant all on tables to anon, authenticated, service_role;

-- 5. เปิด Row Level Security (RLS) และสร้าง Policy สำหรับเริ่มต้นใช้งานส่วนตัว
alter table reminder.boards enable row level security;

drop policy if exists "Allow personal Reminder access" on reminder.boards;
create policy "Allow personal Reminder access"
  on reminder.boards
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- หมายเหตุ: หากในอนาคตเพิ่มระบบ Login (Supabase Auth)
-- สามารถเพิ่มคอลัมน์ user_id uuid แล้วเปลี่ยน Policy เป็น auth.uid() = user_id ได้ครับ
