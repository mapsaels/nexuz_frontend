
-- Add account_status to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS account_status text NOT NULL DEFAULT 'pending';

-- Update existing onboarded profiles to 'approved'
UPDATE public.profiles SET account_status = 'approved' WHERE is_onboarded = true;

-- Update handle_new_user to set status pending
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, account_status) VALUES (NEW.id, 'pending');
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'director');
  RETURN NEW;
END;
$$;

-- Admin can update any profile (for approvals)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can update any profile' AND tablename = 'profiles') THEN
    CREATE POLICY "Admins can update any profile" ON public.profiles
    FOR UPDATE TO authenticated
    USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;
