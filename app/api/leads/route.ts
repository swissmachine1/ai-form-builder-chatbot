import { NextRequest, NextResponse } from 'next/server'
import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = await createClient()
    const formId = request.nextUrl.searchParams.get('form_id')

    let query = supabase.from('leads').select('*')

    if (formId) {
      query = query.eq('form_id', formId)
    } else {
      // Get all forms for current user
      const { data: userForms } = await supabase
        .from('forms')
        .select('id')
        .eq('user_id', user.id)

      if (userForms && userForms.length > 0) {
        const formIds = userForms.map(f => f.id)
        query = query.in('form_id', formIds)
      } else {
        return NextResponse.json([])
      }
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    console.log('My form data:', data);
    return NextResponse.json(data || [])
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
