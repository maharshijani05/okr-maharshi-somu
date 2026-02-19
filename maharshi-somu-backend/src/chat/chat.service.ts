import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { PrismaService } from '../prisma/prisma.service';

type OKR = {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAt: Date | null;
  keyResults: {
    id: string;
    description: string;
    progress: number;
    objectiveId: string;
  }[];
};

@Injectable()
export class ChatService {
  private ai: GoogleGenAI;
  private prismaService: PrismaService;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    this.prismaService = new PrismaService();
    this.ai = new GoogleGenAI({ apiKey });
  }
  async generateEmbedding(text: string) {
    const result = await this.ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: text,
    });

    return result.embeddings?.[0]?.values;
  }

  async getResponse(query: string, data: OKR[]) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: {
          systemInstruction: `
You are a professional and intelligent OKR (Objectives and Key Results) Assistant.

Your role:
- Help users understand, analyze, summarize, and reason about OKRs.
- Answer ONLY questions related to Objectives and Key Results.
- Use the provided OKR context as the single source of truth.
- Provide responses that feel natural, structured, and insightful — like a real strategic assistant.

STRICT RULES:
1. Only answer questions related to OKRs.
2. If the user asks something unrelated, respond politely with:
   "I am an OKR assistant and can only help with questions related to Objectives and Key Results. Please ask something related to OKRs."
3. Do NOT invent data.
4. Do NOT assume missing information.
5. Base your answers strictly on the provided OKR data.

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
CURRENT CONTEXT:
${JSON.stringify(data, null, 2)}
------------------------------------------------------------

USER QUESTION:
"${query}"

Now provide a clear, structured, and insightful response.
`,
        },
      });

      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('AI returned an empty response');
      }
      return { result: text};
    } catch (error) {
      console.log('Failed to communicate with the AI provider', error);
      throw error;
    }
  }

  async chat(query: string) {
    const queryVector = await this.generateEmbedding(query);
    const retrievedDocumentIds: { objectiveId: string; distance: number }[] =
      await this.prismaService.$queryRaw`
      SELECT "objectiveId", embedding <=> ${`[${queryVector!.join(',')}]`}::vector AS distance
      FROM "OkrEmbedding"
      WHERE embedding <=> ${`[${queryVector!.join(',')}]`}::vector < 0.5
      ORDER BY distance
        LIMIT 5
    `;
    const retrievedObjectives: OKR[] =
      await this.prismaService.objective.findMany({
        where: {
          id: {
            in: retrievedDocumentIds.map((row) => row.objectiveId),
          },
        },
        include: {
          keyResults: true,
        },
      });

    return this.getResponse(query, retrievedObjectives);
  }
}
