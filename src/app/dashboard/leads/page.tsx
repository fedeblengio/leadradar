"use client";
import { useEffect, useState } from "react";
import { Target, ExternalLink, Copy, Check, X, MessageSquare } from "lucide-react";
import { toast } from "sonner";

type Lead = {
  id: number; title: string | null; body: string; url: string; platform: string;
  author: string | null; intentScore: number; suggestedResponse: string | null;
  status: string; foundAt: string; monitor: { name: string };
};

const scoreColor = (s: number) => s >= 8 ? "text-green-400 bg-green-600/20" : s >= 5 ? "text-yellow-400 bg-yellow-600/20" : "text-zinc-400 bg-zinc-800";
const platformIcon: Record<string, string> = { reddit: "text-orange-400", google: "text-blue-400", twitter: "text-cyan-400" };

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const params = filter ? `?status=${filter}` : "";
    fetch(`/api/leads${params}`).then((r) => r.json()).then(setLeads);
  }, [filter]);

  const doAction = async (leadId: number, type: string) => {
    await fetch(`/api/leads/${leadId}/action`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status: type } : l));
    toast.success(`Lead marcado como ${type}`);
  };

  const copyResponse = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Respuesta copiada");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Leads</h2>
        <div className="flex gap-2">
          {["", "new", "contacted", "converted", "ignored"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs ${filter === f ? "bg-violet-600 text-white" : "bg-zinc-800 text-zinc-400 hover:text-white"}`}>
              {f || "Todos"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3">
        {leads.map((lead) => (
          <div key={lead.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <Target size={16} className={platformIcon[lead.platform] || "text-zinc-400"} />
                <span className="text-xs text-zinc-500 capitalize">{lead.platform}</span>
                <span className="text-xs text-zinc-600">{lead.monitor.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${scoreColor(lead.intentScore)}`}>
                  {lead.intentScore}/10
                </span>
                <a href={lead.url} target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white">
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>

            {lead.title && <h3 className="font-medium text-sm mb-1">{lead.title}</h3>}
            <p className="text-sm text-zinc-400 mb-3 line-clamp-3">{lead.body}</p>

            {lead.suggestedResponse && (
              <div className="bg-zinc-800 rounded-lg p-3 mb-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-violet-400 flex items-center gap-1"><MessageSquare size={12} /> Respuesta sugerida</span>
                  <button onClick={() => copyResponse(lead.suggestedResponse!)} className="text-zinc-500 hover:text-white"><Copy size={12} /></button>
                </div>
                <p className="text-xs text-zinc-300">{lead.suggestedResponse}</p>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-600">
                {lead.author && `@${lead.author} · `}
                {new Date(lead.foundAt).toLocaleDateString("es-AR")}
              </span>
              {lead.status === "new" && (
                <div className="flex gap-2">
                  <button onClick={() => doAction(lead.id, "contacted")} className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs hover:bg-blue-600/30">Contactado</button>
                  <button onClick={() => doAction(lead.id, "converted")} className="px-2 py-1 bg-green-600/20 text-green-400 rounded text-xs hover:bg-green-600/30"><Check size={12} /></button>
                  <button onClick={() => doAction(lead.id, "ignored")} className="px-2 py-1 bg-zinc-800 text-zinc-500 rounded text-xs hover:bg-zinc-700"><X size={12} /></button>
                </div>
              )}
              {lead.status !== "new" && (
                <span className={`text-xs px-2 py-0.5 rounded ${lead.status === "converted" ? "text-green-400 bg-green-600/20" : lead.status === "contacted" ? "text-blue-400 bg-blue-600/20" : "text-zinc-500 bg-zinc-800"}`}>
                  {lead.status}
                </span>
              )}
            </div>
          </div>
        ))}
        {leads.length === 0 && (
          <p className="text-zinc-500 text-sm text-center py-8">
            Sin leads. Crea un monitor con keywords y ejecuta un scan.
          </p>
        )}
      </div>
    </div>
  );
}
