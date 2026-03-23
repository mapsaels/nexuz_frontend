
-- Trucks table
CREATE TABLE public.trucks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  internal_id text NOT NULL,
  plate text NOT NULL,
  make text NOT NULL,
  model text NOT NULL,
  year integer NOT NULL DEFAULT 2024,
  status text NOT NULL DEFAULT 'Waiting for Order',
  step_index integer NOT NULL DEFAULT 0,
  mileage text NOT NULL DEFAULT '0 km',
  fuel_level integer NOT NULL DEFAULT 100,
  condition text NOT NULL DEFAULT 'Good',
  next_service text,
  revenue numeric NOT NULL DEFAULT 0,
  expenses numeric NOT NULL DEFAULT 0,
  trips_count integer NOT NULL DEFAULT 0,
  current_route text,
  cargo text,
  tonnage numeric NOT NULL DEFAULT 0,
  client_name text,
  eta text,
  job_cards_count integer NOT NULL DEFAULT 0,
  open_pos integer NOT NULL DEFAULT 0,
  last_repair text,
  tyre_serial text,
  turbo_serial text,
  injector_serial text,
  alternator_serial text,
  image_index integer NOT NULL DEFAULT 0,
  return_empty boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(company_id, internal_id),
  UNIQUE(company_id, plate)
);

ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;

-- Drivers table
CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  short_name text NOT NULL,
  full_name text NOT NULL,
  phone text,
  email text,
  nrc text,
  image_index integer NOT NULL DEFAULT 0,
  truck_id uuid REFERENCES public.trucks(id) ON DELETE SET NULL,
  rating numeric(2,1) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Available',
  salary numeric NOT NULL DEFAULT 0,
  napsa numeric NOT NULL DEFAULT 0,
  nhima numeric NOT NULL DEFAULT 0,
  deductions numeric NOT NULL DEFAULT 0,
  trips_count integer NOT NULL DEFAULT 0,
  license_class text,
  license_expiry text,
  joined_date text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;

-- Loading Orders (Trips) table
CREATE TABLE public.loading_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  order_number text NOT NULL,
  order_date text NOT NULL,
  truck_ids text[] NOT NULL DEFAULT '{}',
  client_name text NOT NULL,
  cargo text NOT NULL,
  tonnage numeric NOT NULL DEFAULT 0,
  route text NOT NULL,
  status text NOT NULL DEFAULT 'Draft',
  created_by text NOT NULL DEFAULT 'Fleet Manager',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loading_orders ENABLE ROW LEVEL SECURITY;

-- Job Cards table
CREATE TABLE public.job_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES public.client_companies(id) ON DELETE CASCADE NOT NULL,
  serial_number text NOT NULL,
  truck_id uuid REFERENCES public.trucks(id) ON DELETE CASCADE NOT NULL,
  issue text NOT NULL,
  service_type text NOT NULL DEFAULT 'General',
  description text,
  status text NOT NULL DEFAULT 'Open',
  assigned_staff text,
  created_by text NOT NULL DEFAULT 'Workshop Manager',
  priority text NOT NULL DEFAULT 'Medium',
  labour_cost numeric NOT NULL DEFAULT 0,
  labour_type text NOT NULL DEFAULT 'None',
  freelancer_name text,
  freelancer_rate numeric,
  freelancer_hours numeric,
  total_cost numeric NOT NULL DEFAULT 0,
  vat numeric NOT NULL DEFAULT 0,
  linked_pos text[] NOT NULL DEFAULT '{}',
  parts jsonb NOT NULL DEFAULT '[]',
  event_log jsonb NOT NULL DEFAULT '[]',
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.job_cards ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Company owners and admins can access
-- Trucks
CREATE POLICY "Admins can manage trucks" ON public.trucks
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Company users can view own trucks" ON public.trucks
  FOR SELECT TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

CREATE POLICY "Company users can manage own trucks" ON public.trucks
  FOR ALL TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

-- Drivers
CREATE POLICY "Admins can manage drivers" ON public.drivers
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Company users can view own drivers" ON public.drivers
  FOR SELECT TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

CREATE POLICY "Company users can manage own drivers" ON public.drivers
  FOR ALL TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

-- Loading Orders
CREATE POLICY "Admins can manage loading_orders" ON public.loading_orders
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Company users can view own orders" ON public.loading_orders
  FOR SELECT TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

CREATE POLICY "Company users can manage own orders" ON public.loading_orders
  FOR ALL TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

-- Job Cards
CREATE POLICY "Admins can manage job_cards" ON public.job_cards
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Company users can view own job_cards" ON public.job_cards
  FOR SELECT TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

CREATE POLICY "Company users can manage own job_cards" ON public.job_cards
  FOR ALL TO authenticated
  USING (company_id IN (SELECT id FROM public.client_companies WHERE owner_user_id = auth.uid()));

-- Updated_at triggers
CREATE TRIGGER update_trucks_updated_at BEFORE UPDATE ON public.trucks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON public.drivers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_loading_orders_updated_at BEFORE UPDATE ON public.loading_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_job_cards_updated_at BEFORE UPDATE ON public.job_cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
