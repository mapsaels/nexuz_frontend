
-- Invoices table for ZRA-compliant invoicing (SI, PI, CN, DN)
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.client_companies(id),
  invoice_number text NOT NULL,
  type text NOT NULL DEFAULT 'SI',
  linked_ref text NOT NULL DEFAULT '—',
  linked_ref_type text NOT NULL DEFAULT 'Job Card',
  counterparty text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  vat numeric NOT NULL DEFAULT 0,
  vat_rate numeric NOT NULL DEFAULT 16,
  total_with_vat numeric NOT NULL DEFAULT 0,
  zra_invoice_id text NOT NULL DEFAULT '',
  zra_qr_ref text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Draft',
  description text NOT NULL DEFAULT '',
  truck_id text,
  route text,
  supplier_invoice_number text,
  supplier_vat_number text,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by text NOT NULL DEFAULT 'System',
  submitted_at timestamptz,
  validated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage invoices" ON public.invoices FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Company users can view own invoices" ON public.invoices FOR SELECT USING (company_id IN (SELECT id FROM client_companies WHERE owner_user_id = auth.uid()));
CREATE POLICY "Company users can manage own invoices" ON public.invoices FOR ALL USING (company_id IN (SELECT id FROM client_companies WHERE owner_user_id = auth.uid()));

CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
