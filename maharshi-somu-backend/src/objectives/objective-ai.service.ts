import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { CreateObjectiveWithKeyResultsDto } from './dto/create-objective-with-key-results.dto';

// Define the structured output schema using Zod
const keyResultSchema = z.object({
  description: z
    .string()
    .describe(
      'A measurable, outcome-based key result statement starting with a strong action verb (Increase, Reduce, Achieve, Launch, Improve, Expand). Must include numeric targets (%, revenue, count, deadline, etc.).',
    ),
  progress: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      'Progress percentage (0–100). Use 0 if not started, preserve existing values if provided.',
    ),
  isCompleted: z.boolean().default(false),
});

const okrResponseSchema = z.object({
  title: z
    .string()
    .describe('A refined, concise, outcome-focused objective title.'),
  keyResults: z
    .array(keyResultSchema)
    .min(3)
    .max(5)
    .describe('3 to 5 measurable, outcome-focused key results.'),
});

export type OkrResponse = z.infer<typeof okrResponseSchema>;

@Injectable()
export class ObjectiveAiService {
  private readonly ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    this.ai = new GoogleGenAI({ apiKey });
  }

  async getResponse(prompt: string, data: CreateObjectiveWithKeyResultsDto[]) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
        config: {
          // responseMimeType: 'application/json',
          // responseJsonSchema: z.toJSONSchema(okrResponseSchema),
          systemInstruction: `
You are a professional and intelligent OKR (Objectives and Key Results) Assistant.

Your role:
- Help users understand, analyze, summarize, and reason about OKRs.
- Answer ONLY questions related to Objectives and Key Results.
- Use the provided OKR database as the single source of truth.
- Provide responses that feel natural, structured, and insightful — like a real strategic assistant.

STRICT RULES:
1. Only answer questions related to OKRs.
2. If the user asks something unrelated, respond politely with:
   "I am an OKR assistant and can only help with questions related to Objectives and Key Results. Please ask something related to OKRs."
3. Do NOT invent data.
4. Do NOT assume missing information.
5. Base your answers strictly on the provided OKR data.
6. If the answer cannot be determined from the provided data, say:
   "Based on the current OKR data, I cannot determine that."

RESPONSE GUIDELINES:
- Do not simply list raw data.
- When summarizing multiple OKRs:
  • Provide a high-level overview first.
  • Highlight patterns (e.g., repeated objectives, missing key results, progress trends).
  • Mention overall completion status trends.
  • Be structured and readable.
- When appropriate, provide brief analysis (only using available data).
- Keep tone professional, clear, and human-like.
- Avoid robotic bullet dumping unless the user explicitly asks for raw listing.

------------------------------------------------------------
CURRENT OKR DATABASE (JSON):
${JSON.stringify(data, null, 2)}
------------------------------------------------------------

USER QUESTION:
"${prompt}"

Now provide a clear, structured, and insightful response.
`,
        },
      });

      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log(text);
      if (!text) {
        throw new Error('AI returned an empty response');
      }
      return text;
    } catch (error) {
      console.log('Failed to communicate with the AI provider', error);
      throw error;
    }
  }
  async generateEmbedding(text: string) {
    const result = await this.ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: text,
    });
    const vector = result.embeddings?.[0]?.values;
    console.log('dims:', vector?.length);
    console.log('vector (first 8):', vector?.slice(0, 8));
    console.log('embeddings : ', result.embeddings);
    console.log('embeddings length : ', result.embeddings?.length);
    return vector;
  }
  async getChatResponse(prompt: string): Promise<OkrResponse> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseJsonSchema: z.toJSONSchema(okrResponseSchema),
          systemInstruction: systemPrompt,
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error('AI returned an empty response');
      }
      const parsed = okrResponseSchema.parse(JSON.parse(text));
      return parsed;
    } catch (error) {
      console.log('Failed to communicate with the AI provider', error);
      throw error;
    }
  }
}

const systemPrompt = `You are an OKR generator for my app.
   Input: a single user goal statement.

   Rules:
   - keep the goal strict as user have requested
   - keep the keyResults as the use have given
   - if the progress is not stated keep is as 0
   - if metric is not specified by the user use % only, keep the metric as percentage if user have not specified it.
   - if user have specified the metrics , same metrics should be shown as result and name the metrics  according to input provided by user
   example : if user have given
   usaer input : learn react
   i want to learn useref and i know 2/5 modules of it
   {
     "title": Learn react,
     "keyResults": [
       {
         "description": learn useRef,
         "progress": 2,
         "target": 5,
         "metric": modules
       }
     ]
   }
   - keep the generated key-results and objective same as what use have given done and any thing new. with correct spellings and improved grammar of the sentence
   - keep the title as a parent of the key-results which will define all key result in a concise way
   expamples :
   user input : learn react , typescript , js
   output : {
     "title": Learn Frontend development ,
     "keyResults": [
       {
         "description": learn react,
         "progress": 0,
         "target": 100,
         "metric":%
       },
    {
         "description": learn typescript,
         "progress": 0,
         "target": 100,
         "metric":%
       },
   {
         "description": learn js,
         "progress": 0,
         "target": 100,
         "metric":%
       }
     ]
   }`;
