import { streamText, convertToModelMessages } from 'ai';
import { openai } from "@ai-sdk/openai";
import { z } from 'zod';
import { dummyResponseTool } from '@/app/api/tools/dummyResponseTool';


export async function POST(req) {
  const {messages} = await req.json();
  // console.log(messages)
  const result = streamText({
    model: openai("gpt-4o-mini"),
    instructions: "You are a helpful assistant that provides concise answers to user queries about dummy user data. Use the provided tool to fetch user information when relevant. otherwise, answer based on your knowledge.",
    messages: await convertToModelMessages(messages),
    tools: {
      getDummyResponse: dummyResponseTool,
    },
  });

  return result.toUIMessageStreamResponse();
}