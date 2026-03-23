
-- Drop all restrictive policies on client_companies
DROP POLICY IF EXISTS "Admins can view all companies" ON public.client_companies;
DROP POLICY IF EXISTS "Admins can insert companies" ON public.client_companies;
DROP POLICY IF EXISTS "Admins can update companies" ON public.client_companies;
DROP POLICY IF EXISTS "Admins can delete companies" ON public.client_companies;
DROP POLICY IF EXISTS "Owners can view own company" ON public.client_companies;

-- Recreate as PERMISSIVE policies (default)
CREATE POLICY "Admins can view all companies"
  ON public.client_companies FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert companies"
  ON public.client_companies FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update companies"
  ON public.client_companies FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete companies"
  ON public.client_companies FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners can view own company"
  ON public.client_companies FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_user_id);
