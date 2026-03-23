-- ============================================================
-- NEXUZ Ai — Full Database Schema
-- Generated: 2026-03-13
-- ============================================================

-- =========================
-- ENUMS
-- =========================
CREATE TYPE public.app_role AS ENUM ('admin', 'director', 'transport_manager', 'accountant', 'workshop_staff');

-- =========================
-- FUNCTIONS
-- =========================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, account_status, email) VALUES (NEW.id, 'pending', NEW.email);
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'director');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_admin_new_signup()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  user_email text;
BEGIN
  SELECT email INTO user_email FROM auth.users WHERE id = NEW.user_id;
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

-- =========================
-- TABLES
-- =========================

-- Profiles
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  company_name TEXT NOT NULL DEFAULT '',
  user_name TEXT NOT NULL DEFAULT '',
  brand_color TEXT NOT NULL DEFAULT '213 94% 48%',
  fleet_prefix TEXT NOT NULL DEFAULT 'NXZ',
  is_onboarded BOOLEAN NOT NULL DEFAULT false,
  account_status TEXT NOT NULL DEFAULT 'pending',
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update any profile" ON public.profiles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- User Roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own role" ON public.user_roles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Client Companies
CREATE TABLE public.client_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Zambia',
  fleet_size INTEGER NOT NULL DEFAULT 0,
  active_users INTEGER NOT NULL DEFAULT 0,
  drivers INTEGER NOT NULL DEFAULT 0,
  plan TEXT NOT NULL DEFAULT 'Tier 1',
  tracking_tier TEXT NOT NULL DEFAULT 'None',
  tracking_devices INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial')),
  billing_status TEXT NOT NULL DEFAULT 'current' CHECK (billing_status IN ('current', 'overdue', 'pending')),
  contact_email TEXT,
  contact_phone TEXT,
  fleet_prefix TEXT NOT NULL DEFAULT 'NXZ',
  owner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.client_companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view all companies" ON public.client_companies FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert companies" ON public.client_companies FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update companies" ON public.client_companies FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete companies" ON public.client_companies FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners can view own company" ON public.client_companies FOR SELECT TO authenticated USING (auth.uid() = owner_user_id);
CREATE POLICY "Users can insert own company" ON public.client_companies FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_user_id);
CREATE POLICY "Owners can update own company" ON public.client_companies FOR UPDATE TO authenticated USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);
CREATE TRIGGER update_client_companies_updated_at BEFORE UPDATE ON public.client_companies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trucks
CREATE TABLE public.trucks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  internal_id TEXT NOT NULL,
  plate TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL DEFAULT 2024,
  status TEXT NOT NULL DEFAULT 'Waiting for Order',
  step_index INTEGER NOT NULL DEFAULT 0,
  mileage TEXT NOT NULL DEFAULT '0 km',
  fuel_level INTEGER NOT NULL DEFAULT 100,
  condition TEXT NOT NULL DEFAULT 'Good',
  next_service TEXT,
  revenue NUMERIC NOT NULL DEFAULT 0,
  expenses NUMERIC NOT NULL DEFAULT 0,
  trips_count INTEGER NOT NULL DEFAULT 0,
  current_route TEXT,
  cargo TEXT,
  tonnage NUMERIC NOT NULL DEFAULT 0,
  client_name TEXT,
  eta TEXT,
  job_cards_count INTEGER NOT NULL DEFAULT 0,
  open_pos INTEGER NOT NULL DEFAULT 0,
  last_repair TEXT,
  tyre_serial TEXT,
  turbo_serial TEXT,
  injector_serial TEXT,
  alternator_serial TEXT,
  image_index INTEGER NOT NULL DEFAULT 0,
  return_empty BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(company_id, internal_id),
  UNIQUE(company_id, plate)
);
ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage trucks" ON public.trucks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Company users can view own trucks" ON public.trucks FOR SELECT TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own trucks" ON public.trucks FOR ALL TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE TRIGGER update_trucks_updated_at BEFORE UPDATE ON public.trucks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Drivers
CREATE TABLE public.drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  short_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  nrc TEXT,
  image_index INTEGER NOT NULL DEFAULT 0,
  truck_id UUID REFERENCES public.trucks(id) ON DELETE SET NULL,
  rating NUMERIC(2,1) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Available',
  salary NUMERIC NOT NULL DEFAULT 0,
  napsa NUMERIC NOT NULL DEFAULT 0,
  nhima NUMERIC NOT NULL DEFAULT 0,
  deductions NUMERIC NOT NULL DEFAULT 0,
  trips_count INTEGER NOT NULL DEFAULT 0,
  license_class TEXT,
  license_expiry TEXT,
  joined_date TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage drivers" ON public.drivers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Company users can view own drivers" ON public.drivers FOR SELECT TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own drivers" ON public.drivers FOR ALL TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON public.drivers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Loading Orders
CREATE TABLE public.loading_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  order_number TEXT NOT NULL,
  order_date TEXT NOT NULL,
  truck_ids TEXT[] NOT NULL DEFAULT '{}',
  client_name TEXT NOT NULL,
  cargo TEXT NOT NULL,
  tonnage NUMERIC NOT NULL DEFAULT 0,
  route TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft',
  created_by TEXT NOT NULL DEFAULT 'Fleet Manager',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.loading_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage loading_orders" ON public.loading_orders FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Company users can view own orders" ON public.loading_orders FOR SELECT TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own orders" ON public.loading_orders FOR ALL TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE TRIGGER update_loading_orders_updated_at BEFORE UPDATE ON public.loading_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Job Cards
CREATE TABLE public.job_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  serial_number TEXT NOT NULL,
  truck_id UUID REFERENCES public.trucks(id) ON DELETE CASCADE NOT NULL,
  issue TEXT NOT NULL,
  service_type TEXT NOT NULL DEFAULT 'General',
  description TEXT,
  status TEXT NOT NULL DEFAULT 'Open',
  assigned_staff TEXT,
  created_by TEXT NOT NULL DEFAULT 'Workshop Manager',
  priority TEXT NOT NULL DEFAULT 'Medium',
  labour_cost NUMERIC NOT NULL DEFAULT 0,
  labour_type TEXT NOT NULL DEFAULT 'None',
  freelancer_name TEXT,
  freelancer_rate NUMERIC,
  freelancer_hours NUMERIC,
  total_cost NUMERIC NOT NULL DEFAULT 0,
  vat NUMERIC NOT NULL DEFAULT 0,
  linked_pos TEXT[] NOT NULL DEFAULT '{}',
  parts JSONB NOT NULL DEFAULT '[]',
  event_log JSONB NOT NULL DEFAULT '[]',
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.job_cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage job_cards" ON public.job_cards FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Company users can view own job_cards" ON public.job_cards FOR SELECT TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own job_cards" ON public.job_cards FOR ALL TO authenticated USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE TRIGGER update_job_cards_updated_at BEFORE UPDATE ON public.job_cards FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Invoices (ZRA-Compliant)
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.client_companies(id),
  invoice_number TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'SI',
  linked_ref TEXT NOT NULL DEFAULT '—',
  linked_ref_type TEXT NOT NULL DEFAULT 'Job Card',
  counterparty TEXT NOT NULL,
  amount NUMERIC NOT NULL DEFAULT 0,
  vat NUMERIC NOT NULL DEFAULT 0,
  vat_rate NUMERIC NOT NULL DEFAULT 16,
  total_with_vat NUMERIC NOT NULL DEFAULT 0,
  zra_invoice_id TEXT NOT NULL DEFAULT '',
  zra_qr_ref TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Draft',
  description TEXT NOT NULL DEFAULT '',
  truck_id TEXT,
  route TEXT,
  supplier_invoice_number TEXT,
  supplier_vat_number TEXT,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by TEXT NOT NULL DEFAULT 'System',
  submitted_at TIMESTAMPTZ,
  validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage invoices" ON public.invoices FOR ALL USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Company users can view own invoices" ON public.invoices FOR SELECT USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own invoices" ON public.invoices FOR ALL USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- AI Features (Admin)
CREATE TABLE public.ai_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT false,
  alerts INTEGER NOT NULL DEFAULT 0,
  accuracy NUMERIC(5,1) NOT NULL DEFAULT 0,
  predictions INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_features ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view ai_features" ON public.ai_features FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update ai_features" ON public.ai_features FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert ai_features" ON public.ai_features FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete ai_features" ON public.ai_features FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_ai_features_updated_at BEFORE UPDATE ON public.ai_features FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Platform Integrations (Admin)
CREATE TABLE public.platform_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'disconnected',
  usage_info TEXT NOT NULL DEFAULT '—',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.platform_integrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view integrations" ON public.platform_integrations FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update integrations" ON public.platform_integrations FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert integrations" ON public.platform_integrations FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete integrations" ON public.platform_integrations FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_platform_integrations_updated_at BEFORE UPDATE ON public.platform_integrations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Platform Countries (Admin)
CREATE TABLE public.platform_countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.platform_countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view countries" ON public.platform_countries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage countries" ON public.platform_countries FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- =========================
-- TRIGGERS (Auth)
-- =========================
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER on_new_signup_notify_admin
  AFTER INSERT ON public.profiles
  FOR EACH ROW WHEN (NEW.account_status = 'pending')
  EXECUTE FUNCTION public.notify_admin_new_signup();
