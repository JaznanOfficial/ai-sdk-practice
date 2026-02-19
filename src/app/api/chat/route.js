import { streamText, convertToModelMessages, Output  } from 'ai';
import { openai } from "@ai-sdk/openai";
import { z } from 'zod';


export async function POST(req) {
  const  context  = await req.json();
    // console.log(messages)
  const result = streamText({
    model: openai("gpt-4o-mini"),
    system: "You are a helpful assistant that provides concise answers to user queries. if user ask for contact give him url https://jaznan.com/contact",
    prompt:  context,
    output: Output.object({
    schema: z.object({
  notifications: z.array(
    z.object({
      
      message: z.string().describe('Message. Do not use emojis or links.'),
      button:z.object({
        text: z.string().describe('Button text. Do not use emojis or links.'),
        url: z.string().describe('Button URL. Must be a valid URL.'),
      })
      
    }),
  ),
}),
    onerror: (err) => {console.error("Error in output stream:", err);
    }
  }),
  });

  return result.toTextStreamResponse();
}