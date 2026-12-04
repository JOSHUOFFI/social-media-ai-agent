CREATE TABLE public.campaign (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 60),
  icon TEXT NOT NULL,
  office_image TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.campaign FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT ON TABLE public.campaign TO authenticated;

CREATE POLICY "campaign_owner_select" ON public.campaign
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "campaign_owner_insert" ON public.campaign
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
