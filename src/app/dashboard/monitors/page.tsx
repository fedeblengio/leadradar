"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Radar, Hash } from "lucide-react";
import { toast } from "sonner";

type Keyword = { id: number; term: string; subreddits: string[] };
type Monitor = { id: number; name: string; description: string | null; active: boolean; keywords: Keyword[]; _count: { leads: number } };

export default function MonitorsPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [addingKeywordTo, setAddingKeywordTo] = useState<number | null>(null);
  const [newTerm, setNewTerm] = useState("");
  const [newSubs, setNewSubs] = useState("");

  useEffect(() => { fetch("/api/monitors").then((r) => r.json()).then(setMonitors); }, []);

  const createMonitor = async () => {
    if (!name.trim()) return;
    const res = await fetch("/api/monitors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description: desc || null }) });
    if (res.ok) {
      const m = await res.json();
      setMonitors((prev) => [{ ...m, keywords: [], _count: { leads: 0 } }, ...prev]);
      setName(""); setDesc(""); setShowCreate(false);
      toast.success("Monitor creado");
    }
  };

  const addKeyword = async (monitorId: number) => {
    if (!newTerm.trim()) return;
    const subreddits = newSubs.split(",").map((s) => s.trim()).filter(Boolean);
    const res = await fetch(`/api/monitors/${monitorId}/keywords`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ term: newTerm, subreddits }),
    });
    if (res.ok) {
      const kw = await res.json();
      setMonitors((prev) => prev.map((m) => m.id === monitorId ? { ...m, keywords: [...m.keywords, kw] } : m));
      setNewTerm(""); setNewSubs(""); setAddingKeywordTo(null);
      toast.success("Keyword agregada");
    }
  };

  const deleteKeyword = async (monitorId: number, keywordId: number) => {
    await fetch(`/api/monitors/${monitorId}/keywords`, {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keywordId }),
    });
    setMonitors((prev) => prev.map((m) => m.id === monitorId ? { ...m, keywords: m.keywords.filter((k) => k.id !== keywordId) } : m));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Monitores</h2>
        <button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2 px-3 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm">
          <Plus size={16} /> Nuevo monitor
        </button>
      </div>

      {showCreate && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
          <input type="text" placeholder="Nombre (ej: Leads de desarrollo web)" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
          <input type="text" placeholder="Descripción de tu negocio (para IA)" value={desc} onChange={(e) => setDesc(e.target.value)}
            className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
          <div className="flex gap-2">
            <button onClick={createMonitor} className="px-4 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm">Crear</button>
            <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm">Cancelar</button>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {monitors.map((m) => (
          <div key={m.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Radar size={20} className="text-violet-400" />
                <div>
                  <h3 className="font-semibold">{m.name}</h3>
                  {m.description && <p className="text-xs text-zinc-500">{m.description}</p>}
                </div>
              </div>
              <span className="text-xs text-zinc-500">{m._count.leads} leads</span>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-zinc-500 font-medium">Keywords:</p>
              {m.keywords.map((k) => (
                <div key={k.id} className="flex items-center justify-between bg-zinc-800 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Hash size={14} className="text-violet-400" />
                    <span className="text-sm">{k.term}</span>
                    {k.subreddits.length > 0 && (
                      <span className="text-xs text-zinc-500">r/{k.subreddits.join(", r/")}</span>
                    )}
                  </div>
                  <button onClick={() => deleteKeyword(m.id, k.id)} className="text-zinc-500 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              ))}
              {addingKeywordTo === m.id ? (
                <div className="space-y-2">
                  <input type="text" placeholder="Keyword (ej: looking for web developer)" value={newTerm} onChange={(e) => setNewTerm(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
                  <input type="text" placeholder="Subreddits (opcional, separados por coma)" value={newSubs} onChange={(e) => setNewSubs(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500" />
                  <button onClick={() => addKeyword(m.id)} className="px-3 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm">Agregar</button>
                </div>
              ) : (
                <button onClick={() => setAddingKeywordTo(m.id)} className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300">
                  <Plus size={12} /> Agregar keyword
                </button>
              )}
            </div>
          </div>
        ))}
        {monitors.length === 0 && !showCreate && (
          <p className="text-zinc-500 text-sm text-center py-8">Sin monitores. Crea uno para empezar a buscar leads.</p>
        )}
      </div>
    </div>
  );
}
