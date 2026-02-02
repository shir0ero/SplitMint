// File: app/api/mintsense/route.ts
import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: Request) {
  try {
    // Validate API key exists
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const { prompt } = await request.json();
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant for managing group expenses and providing financial advice.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 500,
    });

    const response = completion.choices[0]?.message?.content || 'No response';
    return NextResponse.json({ response });
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    
    // Return detailed error info
    const errorMessage = error?.message || 'Failed to process request';
    const status = error?.status || 500;
    
    return NextResponse.json(
      { error: errorMessage },
      { status }
    );
  }
}
