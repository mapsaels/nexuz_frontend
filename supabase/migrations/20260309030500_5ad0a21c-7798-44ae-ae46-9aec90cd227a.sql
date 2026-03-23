
-- Client companies table for admin management
CREATE TABLE public.client_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL DEFAULT 'Zambia',
  fleet_size integer NOT NULL DEFAULT 0,
  active_users integer NOT NULL DEFAULT 0,
  drivers integer NOT NULL DEFAULT 0,
  plan text NOT NULL DEFAULT 'Tier 1',
  tracking_tier text NOT NULL DEFAULT 'None',
  tracking_devices integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial')),
  billing_status text NOT NULL DEFAULT 'current' CHECK (billing_status IN ('current', 'overdue', 'pending')),
  contact_email text,
  contact_phone text,
  fleet_prefix text NOT NULL DEFAULT 'NXZ',
  owner_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.client_companies ENABLE ROW LEVEL SECURITY;

-- Admin can do everything (using has_role function)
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

-- Company owners can view their own company
CREATE POLICY "Owners can view own company"
  ON public.client_companies FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_user_id);

-- Auto-update updated_at
CREATE TRIGGER update_client_companies_updated_at
  BEFORE UPDATE ON public.client_companies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
