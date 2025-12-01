import { NextRequest, NextResponse } from 'next/server'
import { createClient, getAuthenticatedUser } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'
import { Step } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser()
    // if (!user) {
    //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    // }

    const body = await request.json()
    const { prompt } = body
    if (!prompt) {
      return NextResponse.json({ error: 'prompt' }, { status: 400 })
    }

    // Step JSON Schema for LLM
    const AnswerSchema =
      `{
          "title": "creative descriptive name",
          "welcome_message": "first AI message after name/email capture",
          "steps": [
              {
                  "order": 1,
                  "keyword": "Keyword Of AI Question, first letter must be Uppercase."
                  "ai_question": "first question",
                  "type": "QUESTION",
                  "purpose": "why this question is asked",
                  "branching_logic": "how answer affects flow"
              }
              // continue for all steps
          ],
          "ending_conditions": {
              "show_calendar_message": "message when qualified",
              "unqualified_message": "message when not qualified"
          },
          "output_metadata": {
              "transcript_points": [
                  "key data points to capture"
              ],
              "inferred_needs": [
                  "potential needs to infer"
              ],
              "inferred_use_case": "primary use case to identify",
              "urgency_estimate_cue": "how to estimate urgency"
          }
      }`

    // Build the prompt for LLM
    const userPrompt =
      `User's description of the form they want :
      “${prompt}”
       ${AnswerSchema}
      the first step must be:
      {
        "order" : 1,
        "keyword" : "Lead Capture",
        "ai_question": "Name + Email Capture",
        "type" : "STATIC"
      }

      the last step must be:
      {
        "order" : "last order + 1"
        "keyword" : "Outcome",
        "type" : "END"
      }

      Not hard-coded questions, not user-made question blocks.

      The AI decides all of this based on the user’s simple description.
      It should feel like a chat script, not form inputs.
      Create a natural, adaptive conversation that qualifies prospects and either books calls or politely disqualifies them.`

    // Call OpenAI to generate steps using Vercel AI SDK
    // Using gpt-4-turbo which supports JSON mode
    const { text } = await generateText({
      model: openai('gpt-4-turbo') as any,
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating conversational intake forms. Return your response as valid JSON only. Required: only 4-10 steps. But do not include "```"sign.',
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.7,
    })
    
    const responseText = text || '{}'
    console.log('Response:', responseText);
    let parsed: any
    try {
      parsed = JSON.parse(responseText)
    } catch (e) {
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 })
    }

    // Extract steps array (handle different response formats)
    let steps: Step[] = parsed.steps || parsed.steps_array || []

    if (!Array.isArray(steps) || steps.length === 0) {
      return NextResponse.json({ error: 'Invalid response format from AI - no steps generated' }, { status: 500 })
    }

    // Ensure steps have IDs and proper structure
    steps = steps.map((step: any, index: number) => ({
      id: randomUUID(),
      type: step.type,
      order: step.order !== undefined ? step.order : index + 1,
      keyword: step.keyword,
      ai_question: step.ai_question,
      purpose: step.purpose,
      branching_logic: step.branching_logic,
    }))

    // Validate step count
    if (steps.length < 4 || steps.length > 10) {
      return NextResponse.json({
        error: `Generated form has ${steps.length} steps. Required: 4-10 steps.`
      }, { status: 500 })
    }

    // Create form with generated steps
    const now = new Date().toISOString()

    const formData = {
      id: randomUUID(),
      user_id: randomUUID(),
      ...parsed,
      created_at: now,
      updated_at: now,
    }

    //save to supabase
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('forms')
      .insert(formData)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(formData, { status: 201 })
  } catch (error: any) {
    console.error('Generation error:', error)
    return NextResponse.json({ error: error.message || 'Failed to generate form' }, { status: 500 })
  }
}