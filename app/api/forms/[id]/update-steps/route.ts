import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'
import { Step } from '@/lib/types'
import { randomUUID } from 'crypto'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const { prompt, currentSteps } = body
    const { id: formId } = await params

    if (!prompt || !currentSteps || !Array.isArray(currentSteps)) {
      return NextResponse.json(
        { error: 'Missing required fields: prompt, currentSteps' },
        { status: 400 }
      )
    }

    // Get form from database
    const supabase = await createClient()
    const { data: form, error: formError } = await supabase
      .from('forms')
      .select('*')
      .eq('id', formId)
      .single()

    if (formError || !form) {
      return NextResponse.json(
        { error: 'Form not found' },
        { status: 404 }
      )
    }

    // Build prompt for AI to update steps
    const updatePrompt = `You are an expert at refining conversational intake forms.

Current Form Steps:
${JSON.stringify(currentSteps, null, 2)}

User's Request:
"${prompt}"

Based on the user's request, update the form steps. You can:
- Modify existing questions to be more strict, casual, detailed, etc.
- Add new questions (if requested)
- Remove questions (if requested)
- Update branching logic
- Adjust question order

IMPORTANT:
- Keep the first step as STATIC type (Lead Capture)
- Keep the last step as END type (Outcome)
- Maintain proper order numbering
- Return ONLY valid JSON array of steps in this format:
[
  {
    "order": 1,
    "keyword": "Lead Capture",
    "ai_question": "Name + Email Capture",
    "type": "STATIC"
  },
  {
    "order": 2,
    "keyword": "Question Keyword",
    "ai_question": "The updated question text",
    "type": "QUESTION",
    "purpose": "why this question is asked",
    "branching_logic": "how answer affects flow"
  },
  // ... more steps
  {
    "order": N,
    "keyword": "Outcome",
    "type": "END"
  }
]

Return ONLY the JSON array, no markdown, no code blocks, no explanations.`

    // Call AI to update steps
    const { text } = await generateText({
      model: openai('gpt-4-turbo') as any,
      messages: [
        {
          role: 'system',
          content: 'You are an expert at refining conversational intake forms. Return ONLY valid JSON array of steps, no markdown, no code blocks.',
        },
        {
          role: 'user',
          content: updatePrompt,
        },
      ],
      temperature: 0.7,
    })

    let parsedSteps: any[]
    try {
      // Clean the response (remove markdown if present)
      const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      parsedSteps = JSON.parse(cleanedText)
      
      if (!Array.isArray(parsedSteps)) {
        throw new Error('Response is not an array')
      }
    } catch (e) {
      console.error('Failed to parse AI response:', text)
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      )
    }

    // Ensure steps have IDs and proper structure
    const updatedSteps: Step[] = parsedSteps.map((step: any, index: number) => ({
      id: step.id || randomUUID(),
      order: step.order !== undefined ? step.order : index + 1,
      keyword: step.keyword || `Step ${index + 1}`,
      type: step.type || 'QUESTION',
      ai_question: step.ai_question,
      purpose: step.purpose,
      branching_logic: step.branching_logic,
    }))

    // Validate: First step must be STATIC, last step must be END
    if (updatedSteps[0]?.type !== 'STATIC') {
      return NextResponse.json(
        { error: 'First step must be STATIC type' },
        { status: 400 }
      )
    }

    if (updatedSteps[updatedSteps.length - 1]?.type !== 'END') {
      return NextResponse.json(
        { error: 'Last step must be END type' },
        { status: 400 }
      )
    }

    // Update form in database
    const { data: updatedForm, error: updateError } = await supabase
      .from('forms')
      .update({
        steps: updatedSteps,
        updated_at: new Date().toISOString()
      })
      .eq('id', formId)
      .select()
      .single()

    if (updateError) {
      console.error('Database update error:', updateError)
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      form: updatedForm,
      steps: updatedSteps
    })

  } catch (error: any) {
    console.error('Error updating steps:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update steps' },
      { status: 500 }
    )
  }
}

