
-- Forms table
CREATE TABLE IF NOT EXISTS forms (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    welcome_message TEXT NOT NULL,
    steps JSONB, -- New step-based flow
    ending_conditions JSONB, 
    output_metadata JSONB, 
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads table
CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    form_id TEXT NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    conversation_history JSONB NOT NULL,
    contact_info JSONB NOT NULL, -- {name: string, email: string}
    inferred_needs TEXT[],
    inferred_use_case TEXT,
    urgency_estimate TEXT,
    score INTEGER CHECK (score >= 0 AND score <= 100),
    status TEXT NOT NULL CHECK (status IN ('Qualified', 'Unqualified')),
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_form_id ON leads(form_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);