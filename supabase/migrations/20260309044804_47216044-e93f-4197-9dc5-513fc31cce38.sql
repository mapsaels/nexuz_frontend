
-- AI Features table
CREATE TABLE public.ai_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT false,
  alerts integer NOT NULL DEFAULT 0,
  accuracy numeric(5,1) NOT NULL DEFAULT 0,
  predictions integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view ai_features" ON public.ai_features
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update ai_features" ON public.ai_features
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert ai_features" ON public.ai_features
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete ai_features" ON public.ai_features
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Platform Integrations table
CREATE TABLE public.platform_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  category text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'disconnected',
  usage_info text NOT NULL DEFAULT '—',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_integrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view integrations" ON public.platform_integrations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update integrations" ON public.platform_integrations
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert integrations" ON public.platform_integrations
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete integrations" ON public.platform_integrations
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Platform Countries table
CREATE TABLE public.platform_countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_countries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view countries" ON public.platform_countries
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage countries" ON public.platform_countries
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Triggers for updated_at
CREATE TRIGGER update_ai_features_updated_at BEFORE UPDATE ON public.ai_features
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_platform_integrations_updated_at BEFORE UPDATE ON public.platform_integrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
