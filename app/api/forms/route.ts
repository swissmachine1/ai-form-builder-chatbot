import { NextRequest, NextResponse } from 'next/server'
import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()
    const { data, error } = await supabase
      .from('forms')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const supabase = await createClient()

    const now = new Date().toISOString()
    const formData = {
      id: body.id || randomUUID(), // Use provided ID if available (for file upload before form creation)
      user_id: user.id,
      title: body.title,
      description: body.description || null,
      cta_type: body.cta_type || 'Submit',
      fields: body.fields || null, // Legacy support
      steps: body.steps || null, // New step-based flow
      context: body.context || '',
      context_documents: body.context_documents || null,
      template_type: body.template_type || null,
      embed_settings: body.embed_settings || {
        primary_color: '#0ea5e9',
        button_text: 'Start Chat',
        position: 'inline',
        width: '100%'
      },
      created_at: now,
      updated_at: now
    }

    const { data, error } = await supabase
      .from('forms')
      .insert(formData)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Trigger embedding for all context documents (fire and forget)
    if (body.context_documents && Array.isArray(body.context_documents) && body.context_documents.length > 0) {
      // Trigger embedding for each document asynchronously
      body.context_documents.forEach((documentId: string) => {
        // Use internal API call (server-side)
        fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/documents/${documentId}/embed`, {
          method: 'POST',
          headers: {
            'Authorization': request.headers.get('authorization') || '',
          },
        }).catch(err => {
          console.error(`Failed to trigger embedding for document ${documentId}:`, err)
          // Don't throw - embedding can happen later
        })
      })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

