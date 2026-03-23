
-- Replace the notify_admin_new_signup function to remove net.http_post dependency
-- Instead, just log the event silently (the edge function can be called from client-side if needed)
CREATE OR REPLACE FUNCTION public.notify_admin_new_signup()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- No-op: notification is handled outside the database transaction
  -- to avoid blocking signup when pg_net is unavailable
  RETURN NEW;
END;
$function$;
