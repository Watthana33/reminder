-- =====================================================================
-- Reminder App — Supabase Schema & Strict RLS Setup (Schema: reminder)
-- วิธีใช้: ก๊อปปี้โค้ดทั้งหมดนี้ไปวางใน Supabase -> SQL Editor -> กด Run
-- ปลอดภัย 100%:
--   1. ไม่กระทบกับตารางเดิมใน schema "public" ของโปรเจกต์ Dashboard
--   2. รันซ้ำทับของเดิมได้ปลอดภัย (ใช้ IF NOT EXISTS)
--   3. ล็อกสิทธิ์ RLS เฉพาะบัญชีที่ล็อกอิน (auth.uid() = user_id) เท่านั้น!
-- =====================================================================

-- 1. สร้าง Schema แยกเฉพาะของแอป Reminder
create schema if not exists reminder;

-- 2. กำหนดสิทธิ์ให้ Supabase API เข้าถึง Schema "reminder" ได้
grant usage on schema reminder to anon, authenticated, service_role;

-- 3. สร้างตารางเก็บข้อมูลบอร์ดทั้งหมดของ Reminder (ผูกกับ user_id)
create table if not exists reminder.boards (
  id text primary key,
  user_id uuid not null default auth.uid(),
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

-- กรณีเคยสร้างตารางไว้ก่อนหน้านี้แล้ว ให้เพิ่มคอลัมน์ user_id เข้าไปโดยไม่ลบข้อมูลเก่า
alter table reminder.boards
  add column if not exists user_id uuid default auth.uid();

-- 4. มอบสิทธิ์อ่าน/เขียนตารางใน Schema "reminder"
grant select on all tables in schema reminder to anon;
grant all on all tables in schema reminder to authenticated, service_role;
grant all on all sequences in schema reminder to authenticated, service_role;

alter default privileges in schema reminder
grant all on tables to authenticated, service_role;

-- 5. เปิด Row Level Security (RLS) แบบเข้มงวดเฉพาะเจ้าของบัญชีเท่านั้น!
alter table reminder.boards enable row level security;

-- ลบ Policy เก่าที่เคยเปิดกว้าง (ถ้ามี)
drop policy if exists "Allow personal Reminder access" on reminder.boards;
drop policy if exists "Users can manage own Reminder boards" on reminder.boards;

-- อนุญาตให้เฉพาะผู้ใช้ที่ล็อกอินแล้ว อ่าน/เพิ่ม/แก้ไข/ลบ เฉพาะบอร์ดของตัวเองเท่านั้น
create policy "Users can manage own Reminder boards"
  on reminder.boards
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- หมายเหตุสำหรับข้อมูลเก่าที่สร้างก่อนเปิด Login (ถ้ามี):
-- หากคุณมีบอร์ดเก่าที่ user_id เป็น NULL และต้องการดึงกลับมาเป็นของบัญชีคุณหลังล็อกอิน
-- ให้รันคำสั่งนี้ 1 ครั้ง (แทนที่ YOUR_USER_UUID ด้วย User UID จากหน้า Authentication -> Users):
-- update reminder.boards set user_id = 'YOUR_USER_UUID' where user_id is null;
