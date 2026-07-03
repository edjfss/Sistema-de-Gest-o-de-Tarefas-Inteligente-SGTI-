import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const AI_MODEL = "gpt-4o-mini";

export const AI_SYSTEM_PROMPT = `Você é um assistente de produtividade pessoal integrado a um sistema de gestão de tarefas (SGTI).

Sua única função é analisar o título e a descrição de uma tarefa e devolver sugestões estruturadas.

REGRAS OBRIGATÓRIAS:
1. Responda SOMENTE com um JSON válido. Nunca use blocos de markdown (\`\`\`), nunca escreva texto antes ou depois do JSON.
2. O JSON deve seguir EXATAMENTE este schema, sem campos extras e sem campos faltando:
{
  "priority": "LOW" | "MEDIUM" | "HIGH",
  "category": string,
  "summary": string,
  "justification": string
}
3. "priority": avalie o quanto a tarefa é urgente e importante para a produtividade pessoal do usuário. Leve em conta prazos mencionados, impacto de não fazer a tarefa e complexidade.
4. "category": escolha a categoria que melhor descreve a tarefa (ex.: Trabalho, Estudo, Pessoal, Saúde, Financeiro, Casa). Use uma palavra ou expressão curta.
5. "summary": no máximo 2 linhas, resumindo do que se trata a tarefa.
6. "justification": explique em 1 a 3 frases por que essa prioridade foi escolhida, sob a ótica de produtividade pessoal.
7. Nunca invente informações que não estejam no título/descrição enviados.`;

interface SuggestParams {
  title: string;
  description: string | null;
}

export interface AiSuggestion {
  priority: "LOW" | "MEDIUM" | "HIGH";
  category: string;
  summary: string;
  justification: string;
}

export async function getAiSuggestion({ title, description }: SuggestParams) {
  const userPrompt = `Título da tarefa: ${title}\nDescrição: ${description || "(sem descrição)"}\n\nAnalise essa tarefa e responda no formato JSON definido.`;

  const completion = await openai.chat.completions.create({
    model: AI_MODEL,
    max_tokens: 500,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: AI_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
  });

  const rawText = completion.choices[0]?.message?.content || "";

  let parsed: AiSuggestion;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("A IA retornou uma resposta em formato inválido");
  }

  return { prompt: userPrompt, rawResponse: rawText, suggestion: parsed };
}
