-- Performance indexes
create index if not exists idx_progress_logs_child_date on progress_logs (child_id, log_date desc);
create index if not exists idx_sessions_therapist_at on sessions (therapist_id, scheduled_at);
create index if not exists idx_sessions_child_at on sessions (child_id, scheduled_at);
create index if not exists idx_messages_conv_at on messages (conversation_id, created_at desc);
create index if not exists idx_notifications_unread on notifications (recipient_id, read_at) where read_at is null;
create index if not exists idx_children_parent on children (parent_id) where deleted_at is null;
create index if not exists idx_therapist_verification on therapist_profiles (verification_status);

-- Auto-create a profile row when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, created_at, updated_at)
  values (
    new.id,
    'parent',   -- default role; overwritten during onboarding
    now(),
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
