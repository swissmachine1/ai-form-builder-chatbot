import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question, purpose, branchingLogic, userAnswer } = body
    
    if (!question || !userAnswer) {
      return NextResponse.json({ error: 'Question and user answer are required' }, { status: 400 })
    }

    // Build validation prompt for LLM
    const validationPrompt = `You are validating a user's answer to a conversational form question.

Question: "${question}"
${purpose ? `Purpose: ${purpose}` : ''}
${branchingLogic ? `Branching Logic: ${branchingLogic}` : ''}

User's Answer: "${userAnswer}"

Evaluate if the user's answer is appropriate and valid for this question. Consider:
1. Is the answer relevant to the question asked?
2. Does it provide meaningful information?
3. Is it a proper response (not gibberish, random characters, or completely off-topic)?
4. Does it align with the purpose of the question?

Return your response as JSON with this structure:
{
  "valid": true or false,
  "reason": "Brief explanation of why the answer is valid or invalid. If invalid, explain what's wrong and what kind of answer is expected."
}`

    // Call OpenAI to validate the answer
    const { text } = await generateText({
      model: openai('gpt-4-turbo') as any,
      messages: [
        {
          role: 'system',
          content: 'You are an expert at validating conversational form responses. Return your response as valid JSON only. Do not include markdown code blocks.',
        },
        {
          role: 'user',
          content: validationPrompt,
        },
      ],
      temperature: 0.3, // Lower temperature for more consistent validation
    })
    
    const responseText = text || '{}'
    let parsed: any
    try {
      // Clean the response (remove markdown if present)
      const cleanedText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      parsed = JSON.parse(cleanedText)
    } catch (e) {
      console.error('Failed to parse validation response:', responseText)
      // Default to valid if parsing fails to avoid blocking users
      return NextResponse.json({ 
        valid: true, 
        reason: 'Unable to validate answer, proceeding anyway.' 
      })
    }

    return NextResponse.json({
      valid: parsed.valid === true,
      reason: parsed.reason || 'Validation completed'
    })

  } catch (error: any) {
    console.error('Validation error:', error)
    // Default to valid on error to avoid blocking users
    return NextResponse.json({ 
      valid: true, 
      reason: 'Validation service unavailable, proceeding anyway.' 
    })
  }
}

