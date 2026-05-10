import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchAll } from "@/lib/search";
import { scoreAndRespond } from "@/lib/ai/score";

export async function POST() {
  const monitors = await prisma.monitor.findMany({
    where: { active: true },
    include: { keywords: true, user: { select: { nombre: true } } },
  });

  let totalNew = 0;

  for (const monitor of monitors) {
    const newLeadIds: number[] = [];

    for (const keyword of monitor.keywords) {
      const rawLeads = await searchAll(keyword.term, keyword.subreddits);

      for (const raw of rawLeads) {
        const exists = await prisma.lead.findUnique({ where: { externalId: raw.externalId } });
        if (exists) continue;

        const lead = await prisma.lead.create({
          data: {
            title: raw.title,
            body: raw.body,
            url: raw.url,
            platform: raw.platform,
            author: raw.author,
            externalId: raw.externalId,
            monitorId: monitor.id,
          },
        });
        newLeadIds.push(lead.id);
        totalNew++;
      }
    }

    // Score new leads with AI
    if (newLeadIds.length > 0) {
      const leadsToScore = await prisma.lead.findMany({
        where: { id: { in: newLeadIds } },
        select: { id: true, title: true, body: true, platform: true },
      });

      try {
        const businessContext = `Monitor: ${monitor.name}. ${monitor.description || ""}`;
        const scored = await scoreAndRespond(leadsToScore, businessContext);

        for (const s of scored) {
          await prisma.lead.update({
            where: { id: s.id },
            data: {
              intentScore: s.intentScore,
              suggestedResponse: s.suggestedResponse,
            },
          });
        }
      } catch (e) {
        console.error("AI scoring failed:", e);
      }
    }
  }

  return NextResponse.json({ newLeads: totalNew });
}
