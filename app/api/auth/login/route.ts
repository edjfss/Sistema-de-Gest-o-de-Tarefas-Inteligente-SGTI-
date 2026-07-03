import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { comparePassword, signToken } from "@/app/lib/auth";
import { loginSchema } from "@/app/lib/validation";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json(
      { error: "E-mail ou senha inválidos" },
      { status: 401 }
    );
  }

  const passwordMatches = await comparePassword(password, user.password);

  if (!passwordMatches) {
    return NextResponse.json(
      { error: "E-mail ou senha inválidos" },
      { status: 401 }
    );
  }

  const token = signToken({ userId: user.id, email: user.email });

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
}
