-- ============================================================
--  BM PAYSAGES - Installation de la base Supabase
--  A coller dans Supabase : menu "SQL Editor" > "New query" > coller > "Run"
-- ============================================================

-- 1) Table des demandes de rendez-vous
create table if not exists public.demandes (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  nom           text not null check (char_length(nom) between 2 and 100),
  telephone     text not null check (char_length(telephone) between 6 and 30),
  email         text check (email is null or char_length(email) <= 200),
  adresse       text not null check (char_length(adresse) between 2 and 300),
  service       text not null check (char_length(service) <= 100),
  date_souhaitee date,
  creneau       text check (creneau is null or creneau in ('Matin', 'Après-midi', 'Indifférent')),
  message       text check (message is null or char_length(message) <= 2000),
  statut        text not null default 'en_attente'
                check (statut in ('en_attente', 'validee', 'refusee')),
  rdv_confirme  text check (rdv_confirme is null or char_length(rdv_confirme) <= 200),
  note_interne  text check (note_interne is null or char_length(note_interne) <= 1000)
);

-- 2) Liste des administrateurs (toi uniquement)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- 3) Securite : on active les regles (Row Level Security)
alter table public.demandes enable row level security;
alter table public.admins   enable row level security;

-- Fonction : la personne connectee est-elle admin ?
create or replace function public.est_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Les visiteurs peuvent SEULEMENT envoyer une nouvelle demande (jamais lire, modifier, supprimer)
drop policy if exists "visiteurs_envoient" on public.demandes;
create policy "visiteurs_envoient" on public.demandes
  for insert to anon, authenticated
  with check (statut = 'en_attente' and rdv_confirme is null and note_interne is null);

-- Toi (admin) : lire, modifier et supprimer
drop policy if exists "admin_lit" on public.demandes;
create policy "admin_lit" on public.demandes
  for select to authenticated using (public.est_admin());

drop policy if exists "admin_modifie" on public.demandes;
create policy "admin_modifie" on public.demandes
  for update to authenticated using (public.est_admin()) with check (public.est_admin());

drop policy if exists "admin_supprime" on public.demandes;
create policy "admin_supprime" on public.demandes
  for delete to authenticated using (public.est_admin());


-- Droits d'acces de l'API (necessaire si "Accorder automatiquement l'acces API" est decoche)
grant usage on schema public to anon, authenticated;
grant insert on public.demandes to anon, authenticated;
grant select, update, delete on public.demandes to authenticated;
grant execute on function public.est_admin() to authenticated;

-- Personne ne peut lire ou modifier la table admins depuis le site
-- (aucune policy = aucun acces, sauf depuis le SQL Editor de Supabase)

-- ============================================================
--  ETAPE SUIVANTE (une seule fois, APRES avoir cree ton utilisateur
--  dans Authentication > Users > "Add user") :
--  remplace l'e-mail ci-dessous par le tien, puis execute SEULEMENT cette ligne :
--
--  insert into public.admins (user_id) select id from auth.users where email = 'bmpaysagiste@gmail.com';
-- ============================================================
