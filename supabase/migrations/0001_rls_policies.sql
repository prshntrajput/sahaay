-- Enable RLS on all tables
alter table profiles enable row level security;
alter table therapist_profiles enable row level security;
alter table therapist_credentials enable row level security;
alter table therapist_availability enable row level security;
alter table availability_overrides enable row level security;
alter table children enable row level security;
alter table child_caregivers enable row level security;
alter table care_team_members enable row level security;
alter table goals enable row level security;
alter table milestones enable row level security;
alter table progress_logs enable row level security;
alter table milestone_events enable row level security;
alter table assessments enable row level security;
alter table sessions enable row level security;
alter table session_notes enable row level security;
alter table session_summaries enable row level security;
alter table conversations enable row level security;
alter table conversation_participants enable row level security;
alter table messages enable row level security;
alter table ai_conversations enable row level security;
alter table ai_messages enable row level security;
alter table ai_feedback enable row level security;
alter table notifications enable row level security;
alter table push_subscriptions enable row level security;
alter table consents enable row level security;

-- ===== profiles =====
create policy "users read own profile"
  on profiles for select
  using (id = auth.uid());

create policy "users update own profile"
  on profiles for update
  using (id = auth.uid());

create policy "care team reads profiles"
  on profiles for select
  using (
    exists (
      select 1 from care_team_members ctm
      where ctm.therapist_id = profiles.id and ctm.active = true
         or ctm.child_id in (
           select c.id from children c where c.parent_id = auth.uid()
         )
    )
  );

-- ===== children =====
create policy "parent reads own children"
  on children for select
  using (parent_id = auth.uid());

create policy "parent writes own children"
  on children for insert
  with check (parent_id = auth.uid());

create policy "parent updates own children"
  on children for update
  using (parent_id = auth.uid());

create policy "co-caregivers read children"
  on children for select
  using (
    exists (
      select 1 from child_caregivers cc
      where cc.child_id = children.id and cc.caregiver_profile_id = auth.uid()
    )
  );

create policy "care team reads children"
  on children for select
  using (
    exists (
      select 1 from care_team_members ctm
      where ctm.child_id = children.id and ctm.therapist_id = auth.uid() and ctm.active = true
    )
  );

-- ===== progress_logs =====
create policy "care circle reads progress"
  on progress_logs for select
  using (
    exists (
      select 1 from child_caregivers cc
      where cc.child_id = progress_logs.child_id and cc.caregiver_profile_id = auth.uid()
    )
    or exists (
      select 1 from children c where c.id = progress_logs.child_id and c.parent_id = auth.uid()
    )
    or exists (
      select 1 from care_team_members ctm
      where ctm.child_id = progress_logs.child_id and ctm.therapist_id = auth.uid() and ctm.active = true
    )
  );

create policy "care circle writes progress"
  on progress_logs for insert
  with check (
    author_id = auth.uid()
    and (
      exists (
        select 1 from children c where c.id = progress_logs.child_id and c.parent_id = auth.uid()
      )
      or exists (
        select 1 from child_caregivers cc
        where cc.child_id = progress_logs.child_id and cc.caregiver_profile_id = auth.uid()
      )
      or exists (
        select 1 from care_team_members ctm
        where ctm.child_id = progress_logs.child_id and ctm.therapist_id = auth.uid() and ctm.active = true
      )
    )
  );

-- ===== sessions =====
create policy "parent reads own sessions"
  on sessions for select
  using (parent_id = auth.uid());

create policy "therapist reads own sessions"
  on sessions for select
  using (therapist_id = auth.uid());

create policy "parent inserts sessions"
  on sessions for insert
  with check (parent_id = auth.uid());

create policy "therapist updates session status"
  on sessions for update
  using (therapist_id = auth.uid());

create policy "parent cancels sessions"
  on sessions for update
  using (parent_id = auth.uid());

-- ===== session_notes =====
create policy "therapist writes own notes"
  on session_notes for insert
  with check (therapist_id = auth.uid());

create policy "therapist reads own notes"
  on session_notes for select
  using (therapist_id = auth.uid());

create policy "parent reads shared notes"
  on session_notes for select
  using (
    is_shared_with_parent = true
    and exists (
      select 1 from sessions s
      where s.id = session_notes.session_id and s.parent_id = auth.uid()
    )
  );

-- ===== messages =====
create policy "participants read messages"
  on messages for select
  using (
    exists (
      select 1 from conversation_participants cp
      where cp.conversation_id = messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

create policy "participants send messages"
  on messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from conversation_participants cp
      where cp.conversation_id = messages.conversation_id and cp.profile_id = auth.uid()
    )
  );

-- ===== notifications =====
create policy "users read own notifications"
  on notifications for select
  using (recipient_id = auth.uid());

create policy "users update own notifications"
  on notifications for update
  using (recipient_id = auth.uid());

-- ===== ai_conversations =====
create policy "parent reads own ai conversations"
  on ai_conversations for select
  using (parent_id = auth.uid());

create policy "parent writes ai conversations"
  on ai_conversations for insert
  with check (parent_id = auth.uid());

-- ===== ai_messages =====
create policy "parent reads own ai messages"
  on ai_messages for select
  using (
    exists (
      select 1 from ai_conversations ac
      where ac.id = ai_messages.conversation_id and ac.parent_id = auth.uid()
    )
  );

-- ===== consents =====
create policy "users read own consents"
  on consents for select
  using (profile_id = auth.uid());

-- ===== therapist_profiles =====
create policy "anyone reads verified therapists"
  on therapist_profiles for select
  using (verification_status = 'verified');

create policy "therapist reads own profile"
  on therapist_profiles for select
  using (profile_id = auth.uid());

create policy "therapist updates own profile"
  on therapist_profiles for update
  using (profile_id = auth.uid());

-- ===== push_subscriptions =====
create policy "users manage own push subs"
  on push_subscriptions for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());
