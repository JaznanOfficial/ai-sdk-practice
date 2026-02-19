import { streamText, convertToModelMessages } from 'ai';
import { openai } from "@ai-sdk/openai";

export async function POST(req) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai("gpt-4o-mini"),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}