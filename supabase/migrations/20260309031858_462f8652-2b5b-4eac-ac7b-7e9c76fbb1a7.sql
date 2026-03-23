
-- Allow authenticated users to insert their own company (for self-registration during onboarding)
CREATE POLICY "Users can insert own company"
  ON public.client_companies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_user_id);

-- Allow owners to update their own company
CREATE POLICY "Owners can update own company"
  ON public.client_companies FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);
