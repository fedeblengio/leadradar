import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const monitors = await prisma.monitor.findMany({
    where: { userId: Number(session.user.id) },
    include: { keywords: true, _count: { select: { leads: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(monitors);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name, description } = await request.json();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const monitor = await prisma.monitor.create({
    data: { name, description, userId: Number(session.user.id) },
  });
  return NextResponse.json(monitor, { status: 201 });
}
