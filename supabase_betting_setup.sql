-- ==========================================
-- SCRIPT DE MISE EN PLACE DES PARIS (BETWORK)
-- ==========================================

-- 1. Ajouter la colonne des points aux membres existants
ALTER TABLE public.workspace_members ADD COLUMN IF NOT EXISTS points_balance NUMERIC DEFAULT 0;

-- 2. Création de la table 'contests' (Les Tournois)
CREATE TABLE IF NOT EXISTS public.contests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    reward_1 TEXT,
    reward_2 TEXT,
    reward_3 TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Création de la table 'bets' (Les Paris/Questions)
CREATE TABLE IF NOT EXISTS public.bets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    contest_id UUID REFERENCES public.contests(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'closed', 'resolved')),
    winning_option_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Création de la table 'bet_options' (Les Réponses)
CREATE TABLE IF NOT EXISTS public.bet_options (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    bet_id UUID REFERENCES public.bets(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    odds NUMERIC(5, 2) NOT NULL DEFAULT 2.00,
    is_winner BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ajout de la contrainte pour la réponse gagnante (après la création de bet_options)
ALTER TABLE public.bets ADD CONSTRAINT fk_winning_option FOREIGN KEY (winning_option_id) REFERENCES public.bet_options(id) ON DELETE SET NULL;

-- 5. Création de la table 'user_wagers' (Les Mises des Joueurs)
CREATE TABLE IF NOT EXISTS public.user_wagers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    bet_id UUID REFERENCES public.bets(id) ON DELETE CASCADE,
    bet_option_id UUID REFERENCES public.bet_options(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'won', 'lost')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- SÉCURITÉ (RLS) - Simples pour le Hackathon
-- ==========================================

-- Création de la fonction utilitaire pour éviter les boucles infinies (si elle n'existe pas)
CREATE OR REPLACE FUNCTION public.get_my_workspaces()
RETURNS SETOF uuid AS $$
BEGIN
  RETURN QUERY SELECT workspace_id FROM public.workspace_members WHERE user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

ALTER TABLE public.contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bet_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wagers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Voir les contests" ON public.contests FOR SELECT USING (workspace_id IN (SELECT get_my_workspaces()));
CREATE POLICY "Admin gère contests" ON public.contests FOR ALL USING (workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = auth.uid() AND role = 'admin'));

CREATE POLICY "Voir les paris" ON public.bets FOR SELECT USING (contest_id IN (SELECT id FROM public.contests WHERE workspace_id IN (SELECT get_my_workspaces())));
CREATE POLICY "Admin gère paris" ON public.bets FOR ALL USING (contest_id IN (SELECT id FROM public.contests WHERE workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = auth.uid() AND role = 'admin')));

CREATE POLICY "Voir options" ON public.bet_options FOR SELECT USING (bet_id IN (SELECT id FROM public.bets WHERE contest_id IN (SELECT id FROM public.contests WHERE workspace_id IN (SELECT get_my_workspaces()))));
CREATE POLICY "Admin gère options" ON public.bet_options FOR ALL USING (bet_id IN (SELECT id FROM public.bets WHERE contest_id IN (SELECT id FROM public.contests WHERE workspace_id IN (SELECT workspace_id FROM public.workspace_members WHERE user_id = auth.uid() AND role = 'admin'))));

CREATE POLICY "Voir les mises" ON public.user_wagers FOR SELECT USING (bet_id IN (SELECT id FROM public.bets WHERE contest_id IN (SELECT id FROM public.contests WHERE workspace_id IN (SELECT get_my_workspaces()))));
CREATE POLICY "Parier" ON public.user_wagers FOR INSERT WITH CHECK (user_id = auth.uid());


-- ==========================================
-- LOGIQUE MÉTIER (FONCTIONS ET TRIGGERS)
-- ==========================================

-- A. Déduire les points automatiquement quand on place une mise
CREATE OR REPLACE FUNCTION public.process_wager_deduction()
RETURNS TRIGGER AS $$
DECLARE
  v_workspace_id UUID;
  v_current_balance NUMERIC;
BEGIN
  -- Trouver de quel workspace provient ce pari
  SELECT c.workspace_id INTO v_workspace_id 
  FROM public.contests c JOIN public.bets b ON c.id = b.contest_id 
  WHERE b.id = NEW.bet_id;

  -- Vérifier le solde de l'utilisateur
  SELECT points_balance INTO v_current_balance 
  FROM public.workspace_members 
  WHERE user_id = NEW.user_id AND workspace_id = v_workspace_id;

  IF v_current_balance < NEW.amount THEN
     RAISE EXCEPTION 'Fonds insuffisants pour parier.';
  END IF;
  
  -- Déduire la mise du solde
  UPDATE public.workspace_members
  SET points_balance = points_balance - NEW.amount
  WHERE user_id = NEW.user_id AND workspace_id = v_workspace_id;
    
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_wager_inserted ON public.user_wagers;
CREATE TRIGGER on_wager_inserted
BEFORE INSERT ON public.user_wagers
FOR EACH ROW EXECUTE FUNCTION public.process_wager_deduction();


-- B. Fonction pour l'Admin pour "Résoudre" un pari et payer les gagnants
CREATE OR REPLACE FUNCTION public.resolve_bet(p_bet_id UUID, p_winning_option_id UUID)
RETURNS VOID AS $$
DECLARE
  wager RECORD;
  v_odds NUMERIC;
  v_workspace_id UUID;
BEGIN
  -- 1. Marquer le pari comme résolu
  UPDATE public.bets 
  SET status = 'resolved', winning_option_id = p_winning_option_id
  WHERE id = p_bet_id;

  -- 2. Marquer l'option gagnante
  UPDATE public.bet_options
  SET is_winner = true
  WHERE id = p_winning_option_id;

  -- 3. Obtenir la cote de l'option gagnante
  SELECT odds INTO v_odds FROM public.bet_options WHERE id = p_winning_option_id;
  
  -- 4. Obtenir le workspace_id
  SELECT c.workspace_id INTO v_workspace_id 
  FROM public.bets b JOIN public.contests c ON b.contest_id = c.id
  WHERE b.id = p_bet_id;

  -- 5. Traiter toutes les mises
  FOR wager IN SELECT * FROM public.user_wagers WHERE bet_id = p_bet_id AND status = 'pending' LOOP
    IF wager.bet_option_id = p_winning_option_id THEN
      -- GAGNANT : On lui donne ses gains (mise * cote)
      UPDATE public.user_wagers SET status = 'won' WHERE id = wager.id;
      
      UPDATE public.workspace_members
      SET points_balance = points_balance + (wager.amount * v_odds)
      WHERE user_id = wager.user_id AND workspace_id = v_workspace_id;
    ELSE
      -- PERDANT : Le point a déjà été déduit à la création
      UPDATE public.user_wagers SET status = 'lost' WHERE id = wager.id;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- C. MISE À JOUR DE L'AUTOMATE D'INSCRIPTION (Donner 1000 points)
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS TRIGGER AS $$
DECLARE
  new_workspace_id UUID;
  invitation_workspace_id UUID;
BEGIN
  -- CAS 1 : ADMIN (0 point, gère le jeu)
  IF new.raw_user_meta_data->>'workspace_name' IS NOT NULL THEN
    
    INSERT INTO public.workspaces (name, admin_id)
    VALUES (new.raw_user_meta_data->>'workspace_name', new.id)
    RETURNING id INTO new_workspace_id;

    INSERT INTO public.workspace_members (workspace_id, user_id, role, points_balance)
    VALUES (new_workspace_id, new.id, 'admin', 0);

    IF new.raw_user_meta_data->'invited_emails' IS NOT NULL THEN
      INSERT INTO public.invitations (workspace_id, email, invited_by)
      SELECT new_workspace_id, value, new.id
      FROM jsonb_array_elements_text(new.raw_user_meta_data->'invited_emails');
    END IF;

  -- CAS 2 : INVITÉ (1000 points de bienvenue)
  ELSIF new.raw_user_meta_data->>'invite_token' IS NOT NULL THEN
    
    SELECT workspace_id INTO invitation_workspace_id
    FROM public.invitations
    WHERE token::text = new.raw_user_meta_data->>'invite_token';

    IF invitation_workspace_id IS NOT NULL THEN
      -- Ajout de l'invité avec 1000 points !
      INSERT INTO public.workspace_members (workspace_id, user_id, role, points_balance)
      VALUES (invitation_workspace_id, new.id, 'member', 1000);

      UPDATE public.invitations
      SET status = 'accepted'
      WHERE token::text = new.raw_user_meta_data->>'invite_token';
    END IF;

  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
