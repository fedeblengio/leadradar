import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const minScore = searchParams.get("minScore");

  const leads = await prisma.lead.findMany({
    where: {
      monitor: { userId: Number(session.user.id) },
      ...(status ? { status: status as "new" | "contacted" | "converted" | "ignored" } : {}),
      ...(minScore ? { intentScore: { gte: Number(minScore) } } : {}),
    },
    include: { monitor: { select: { name: true } } },
    orderBy: { intentScore: "desc" },
    take: 100,
  });

  return NextResponse.json(leads);
}
