-- Add email column to profiles for easy display
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;

-- Update handle_new_user to store email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, account_status, email) VALUES (NEW.id, 'pending', NEW.email);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'director');
  RETURN NEW;
END;
$$;

-- Backfill emails for existing profiles
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.user_id = u.id AND p.email IS NULL;