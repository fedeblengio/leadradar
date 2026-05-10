import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Radar, Target, Zap, TrendingUp } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const userId = Number(session!.user.id);

  const [monitorCount, leadCount, highIntentCount, convertedCount] = await Promise.all([
    prisma.monitor.count({ where: { userId } }),
    prisma.lead.count({ where: { monitor: { userId } } }),
    prisma.lead.count({ where: { monitor: { userId }, intentScore: { gte: 8 } } }),
    prisma.lead.count({ where: { monitor: { userId }, status: "converted" } }),
  ]);

  const stats = [
    { label: "Monitores", value: monitorCount, icon: Radar, color: "text-violet-400" },
    { label: "Leads", value: leadCount, icon: Target, color: "text-blue-400" },
    { label: "Alta intención (8+)", value: highIntentCount, icon: Zap, color: "text-yellow-400" },
    { label: "Convertidos", value: convertedCount, icon: TrendingUp, color: "text-green-400" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
