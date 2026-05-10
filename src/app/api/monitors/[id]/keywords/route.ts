import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const monitor = await prisma.monitor.findFirst({ where: { id: Number(id), userId: Number(session.user.id) } });
  if (!monitor) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { term, subreddits } = await request.json();
  if (!term) return NextResponse.json({ error: "Term required" }, { status: 400 });

  const keyword = await prisma.keyword.create({
    data: { term, subreddits: subreddits || [], monitorId: Number(id) },
  });
  return NextResponse.json(keyword, { status: 201 });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const { keywordId } = await request.json();
  await prisma.keyword.delete({
    where: { id: keywordId, monitor: { id: Number(id), userId: Number(session.user.id) } },
  });
  return NextResponse.json({ ok: true });
}
