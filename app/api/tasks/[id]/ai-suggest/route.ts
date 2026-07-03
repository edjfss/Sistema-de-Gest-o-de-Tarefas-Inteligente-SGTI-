import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { AuthError, getUserFromRequest } from "@/app/lib/auth";
import { AI_MODEL, getAiSuggestion } from "@/app/lib/ai";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { userId } = getUserFromRequest(request);
    const { id } = await params;

    const task = await prisma.task.findFirst({ where: { id, userId } });

    if (!task) {
      return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
    }

    const { prompt, rawResponse, suggestion } = await getAiSuggestion({
      title: task.title,
      description: task.description,
    });

    await prisma.aiLog.create({
      data: {
        taskId: task.id,
        prompt,
        response: rawResponse,
        model: AI_MODEL,
      },
    });

    return NextResponse.json(suggestion);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    console.error(error);
    return NextResponse.json(
      { error: "Não foi possível obter a sugestão da IA no momento" },
      { status: 502 }
    );
  }
}
