import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const lead = await prisma.lead.findFirst({
    where: { id: Number(id), monitor: { userId: Number(session.user.id) } },
  });
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { type, notes } = await request.json();
  if (!type) return NextResponse.json({ error: "Type required" }, { status: 400 });

  await prisma.leadAction.create({
    data: { type, notes, leadId: Number(id) },
  });

  const statusMap: Record<string, "contacted" | "converted" | "ignored"> = {
    contacted: "contacted",
    converted: "converted",
    ignored: "ignored",
  };

  if (statusMap[type]) {
    await prisma.lead.update({
      where: { id: Number(id) },
      data: { status: statusMap[type] },
    });
  }

  return NextResponse.json({ ok: true });
}
