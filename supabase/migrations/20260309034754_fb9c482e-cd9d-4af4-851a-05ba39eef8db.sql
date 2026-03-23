-- Create a trigger function that calls the edge function on new profile creation
CREATE OR REPLACE FUNCTION public.notify_admin_new_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_email text;
BEGIN
  -- Get the user's email from auth.users
  SELECT email INTO user_email FROM auth.users WHERE id = NEW.user_id;
  
  -- Call the edge function via pg_net
  PERFORM net.http_post(
    url := current_setting('app.settings.supabase_url', true) || '/functions/v1/notify-admin-new-signup',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key', true)
    ),
    body := jsonb_build_object(
      'user_id', NEW.user_id::text,
      'email', COALESCE(user_email, 'unknown')
    )
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger on profiles table (fires after new profile is inserted)
DROP TRIGGER IF EXISTS on_new_signup_notify_admin ON public.profiles;
CREATE TRIGGER on_new_signup_notify_admin
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  WHEN (NEW.account_status = 'pending')
  EXECUTE FUNCTION public.notify_admin_new_signup();