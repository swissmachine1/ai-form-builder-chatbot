import { NextRequest, NextResponse } from 'next/server'
import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params;
    const { data, error } = await supabase
      .from('forms')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// export async function PUT(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const user = await getAuthenticatedUser(request.headers.get('authorization'))
//     if (!user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
//     }

//     const body = await request.json()
//     const supabase = createClient()

//     // Verify ownership
//     const { data: existingForm } = await supabase
//       .from('forms')
//       .select('user_id')
//       .eq('id', params.id)
//       .single()

//     if (!existingForm || existingForm.user_id !== user.id) {
//       return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
//     }

//     const updateData: any = {
//       updated_at: new Date().toISOString()
//     }
//     if (body.title !== undefined) updateData.title = body.title
//     if (body.description !== undefined) updateData.description = body.description
//     if (body.cta_type !== undefined) updateData.cta_type = body.cta_type
//     if (body.fields !== undefined) updateData.fields = body.fields
//     if (body.steps !== undefined) updateData.steps = body.steps
//     if (body.context !== undefined) updateData.context = body.context
//     if (body.context_documents !== undefined) updateData.context_documents = body.context_documents
//     if (body.embed_settings !== undefined) updateData.embed_settings = body.embed_settings

//     const { data, error } = await supabase
//       .from('forms')
//       .update(updateData)
//       .eq('id', params.id)
//       .select()
//       .single()

//     if (error) {
//       return NextResponse.json({ error: error.message }, { status: 500 })
//     }

//     // Trigger embedding for new context documents (fire and forget)
//     if (body.context_documents && Array.isArray(body.context_documents) && body.context_documents.length > 0) {
//       // Get existing form to compare
//       const { data: existingForm } = await supabase
//         .from('forms')
//         .select('context_documents')
//         .eq('id', params.id)
//         .single()

//       const existingDocs = existingForm?.context_documents || []
//       const newDocs = body.context_documents.filter((docId: string) => !existingDocs.includes(docId))

//       // Trigger embedding for each new document asynchronously
//       newDocs.forEach((documentId: string) => {
//         fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/documents/${documentId}/embed`, {
//           method: 'POST',
//           headers: {
//             'Authorization': request.headers.get('authorization') || '',
//           },
//         }).catch(err => {
//           console.error(`Failed to trigger embedding for document ${documentId}:`, err)
//         })
//       })
//     }

//     return NextResponse.json(data)
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message }, { status: 500 })
//   }
// }

// export async function DELETE(
//   request: NextRequest,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const user = await getAuthenticatedUser(request.headers.get('authorization'))
//     if (!user) {
//       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
//     }

//     const supabase = createServerClient()

//     // Verify ownership
//     const { data: existingForm } = await supabase
//       .from('forms')
//       .select('user_id')
//       .eq('id', params.id)
//       .single()

//     if (!existingForm || existingForm.user_id !== user.id) {
//       return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
//     }

//     const { error } = await supabase
//       .from('forms')
//       .delete()
//       .eq('id', params.id)

//     if (error) {
//       return NextResponse.json({ error: error.message }, { status: 500 })
//     }

//     return new NextResponse(null, { status: 204 })
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message }, { status: 500 })
//   }
// }


