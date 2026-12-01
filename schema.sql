-- Jalankan di Neon > SQL Editor
create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  role text not null default 'user' check (role in ('admin','user')),
  created_at timestamptz default now()
);

create table if not exists members (
  id bigint generated always as identity primary key,
  nama text not null,
  pasangan text,
  ayah text,
  ibu text,
  is_root boolean default false,
  created_at timestamptz default now()
);
