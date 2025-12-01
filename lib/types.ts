
export enum Page {
  FORMS = 'FORMS', // Acts as Library
  CREATE_FORM = 'CREATE_FORM', // Acts as Home/Canvas
  FLOW_OVERVIEW = 'FLOW_OVERVIEW', // New Dashboard for specific flow
  PUBLISH = 'PUBLISH',
  LEADS = 'LEADS',
  LEAD_PROFILE = 'LEAD_PROFILE',
  SETTINGS = 'SETTINGS',
  CLIENT_PREVIEW = 'CLIENT_PREVIEW',
}

export interface LeadDisplay {
  id: string;
  name: string;
  email: string;
  source: string;
  formName: string;
  score: number;
  submittedAt: string;
  status: 'new' | 'Qualified' | "Unqualified" | 'contacted' | 'closed';
}

export interface VisitorSession {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  first_url: string;
  referrer_url: string;
  device: string;
  region: string;
  session_duration: string;
  visitor_id: string;
}

export interface Step {
  id: string
  type: 'STATIC' | 'QUESTION' | 'END'
  order: number
  keyword: string
  ai_question?: string 
  purpose?: string 
  branching_logic?: string 
}

export interface Form {
  id: string
  user_id: string
  title: string
  description?: string
  welcome_message: string
  cta_type: string
  // fields?: FormField[] // Legacy support
  steps?: Step[] // New step-based flow
  ending_conditions?: {
    show_calendar_message?: string
    unqualified_message?: string
  }
  output_metadata?: {
    transcript_points?: string[]
    inferred_needs?: string[]
    inferred_use_case?: string
    urgency_estimate_cue?: string
  }
  context: string
  context_documents?: string[]
  template_type?: string
  // embed_settings: EmbedSettings
  created_at: string
  updated_at: string
}

export interface Lead {
  id: string
  form_id: string
  contact_info: {
    name?: string
    email?: string
    phone?: string
  }
  reason: string[]
  responses: Record<string, any>
  conversation_history: ChatMessage[]
  pain_points: string[]
  buying_signals: string[]
  qualification_level: 'hot' | 'warm' | 'cold'
  status: 'Qualified' | 'Unqualified'
  score?: number
  created_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}
