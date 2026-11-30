alter table invites add column if not exists purpose text not null default 'family';

alter table invites drop constraint if exists invites_purpose_check;
alter table invites add constraint invites_purpose_check check (purpose in ('family', 'app'));
