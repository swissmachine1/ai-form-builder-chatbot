import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      formId,
      conversationHistory,
      contactInfo,
      formData
    } = body

    if (!formId || !conversationHistory || !contactInfo || !formData) {
      return NextResponse.json({
        error: 'Missing required fields: formId, conversationHistory, contactInfo, formData'
      }, { status: 400 })
    }

    // Extract form metadata for context
    const endingConditions = formData.ending_conditions || {}
    const outputMetadata = formData.output_metadata || {}
    const steps = formData.steps || []

    // Build evaluation prompt for LLM
    const evaluationPrompt = 
    `You are evaluating a lead's qualification based on their conversation with a conversational form.
      Form Context:
      - Title: ${formData.title || 'N/A'}
      - Ending Conditions: ${JSON.stringify(endingConditions)}
      - Output Metadata: ${JSON.stringify(outputMetadata)}

      Conversation History:
      ${JSON.stringify(conversationHistory, null, 2)}

      Contact Information:
      - Name: ${contactInfo.name}
      - Email: ${contactInfo.email}

      Based on the conversation history and form context, evaluate this lead and determine:

      1. Qualification Status: Should this lead be "Qualified" or "Unqualified"?
      2. Score: A score from 0-100 indicating lead quality
      3. Inferred Needs: Array of key needs identified from the conversation
      4. Inferred Use Case: Primary use case identified
      5. Urgency Estimate: How urgent is their need?
      6. Reason: Detailed explanation of why they are Qualified or Unqualified. Include specific factors like:
        - Budget (if mentioned)
        - Decision-making authority
        - Timeline/urgency
        - Fit with offering
        - Any disqualifying factors

      For the reason field, format it like:
      - Qualified: "Budget ($15k/mo) meets threshold, Decision Maker confirmed (VP Sales), High intent signals detected."
      - Unqualified: "Budget (<$500) below target threshold, No clear timeline indicated, Not a decision maker"

      Return your response as JSON with this structure:
      {
        "status": "Qualified" or "Unqualified",
        "score": 0-100,
        "inferred_needs": ["need1", "need2", ...],
        "inferred_use_case": "primary use case description",
        "urgency_estimate": "urgency level description",
        "reason": "detailed explanation with specific factors"
      }`

    // Call OpenAI to evaluate the lead
    const { text } = await generateText({
      model: openai('gpt-4-turbo') as any,
      messages: [
        {
          role: 'system',
          content: 'You are an expert at evaluating lead qualification based on conversational data. Return your response as valid JSON only. Do not include markdown code blocks.',
        },
        {
          role: 'user',
          content: evaluationPrompt,
        },
      ],
      temperature: 0.3, // Lower temperature for more consistent evaluation
    })

    const responseText = text || '{}'
    let parsed: any
    try {
      // Clean the response (remove markdown if present)
      const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      parsed = JSON.parse(cleanedText)
    } catch (e) {
      console.error('Failed to parse evaluation response:', responseText)
      return NextResponse.json({
        error: 'Failed to parse AI evaluation response'
      }, { status: 500 })
    }

    // Validate parsed response
    if (!parsed.status || !['Qualified', 'Unqualified'].includes(parsed.status)) {
      return NextResponse.json({
        error: 'Invalid status in AI response'
      }, { status: 500 })
    }

    if (typeof parsed.score !== 'number' || parsed.score < 0 || parsed.score > 100) {
      parsed.score = parsed.status === 'Qualified' ? 75 : 25 // Default scores
    }

    // Prepare lead data
    const leadData = {
      id: randomUUID(),
      form_id: formId,
      conversation_history: conversationHistory,
      contact_info: contactInfo,
      inferred_needs: parsed.inferred_needs || [],
      inferred_use_case: parsed.inferred_use_case || null,
      urgency_estimate: parsed.urgency_estimate || null,
      score: Math.round(parsed.score),
      status: parsed.status,
      reason: parsed.reason || `${parsed.status} based on conversation analysis`,
      created_at: new Date().toISOString()
    }

    // Save to Supabase
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('leads')
      .insert(leadData)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      lead: data,
      qualification: {
        status: parsed.status,
        score: Math.round(parsed.score),
        reason: parsed.reason,
        inferred_needs: parsed.inferred_needs || [],
        inferred_use_case: parsed.inferred_use_case,
        urgency_estimate: parsed.urgency_estimate
      }
    })

  } catch (error: any) {
    console.error('Evaluation error:', error)
    return NextResponse.json({
      error: error.message || 'Failed to evaluate lead'
    }, { status: 500 })
  }
}

