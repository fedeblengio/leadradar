import Link from "next/link";
import { Radar, Target, Brain, MessageSquare, Bell, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h1 className="text-xl font-bold text-violet-500">LeadRadar</h1>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors">Entrar</Link>
          <Link href="/login" className="px-4 py-2 text-sm bg-violet-600 hover:bg-violet-700 rounded-lg font-medium">Empezar gratis</Link>
        </div>
      </nav>

      <section className="text-center px-6 py-24 max-w-4xl mx-auto">
        <div className="inline-block px-3 py-1 bg-violet-600/20 text-violet-400 text-xs rounded-full mb-6">
          Encontrá clientes que ya te buscan
        </div>
        <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
          Leads que piden lo que vendés —{" "}
          <span className="text-violet-500">en tiempo real</span>
        </h2>
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-8">
          Monitoreamos Reddit, Twitter y foros buscando personas que necesitan exactamente
          lo que ofrecés. IA califica la intención y te sugiere cómo responder.
        </p>
        <Link href="/login" className="px-8 py-3 bg-violet-600 hover:bg-violet-700 rounded-xl font-medium text-lg transition-colors">
          Crear cuenta gratis
        </Link>
      </section>

      <section className="px-6 py-20 max-w-6xl mx-auto">
        <h3 className="text-2xl font-bold text-center mb-12">Todo lo que necesitás</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Radar, title: "Monitoreo 24/7", desc: "Escaneamos Reddit, Twitter/X y foros cada 6 horas buscando tus keywords." },
            { icon: Brain, title: "IA que califica", desc: "GPT-4o analiza cada post y le asigna un score de intención de compra del 1 al 10." },
            { icon: MessageSquare, title: "Respuestas sugeridas", desc: "La IA te redacta una respuesta no-spam perfecta para cada lead de alta intención." },
            { icon: Target, title: "Keywords ilimitadas", desc: "Agrega todas las keywords y subreddits que quieras. Monitoreamos todo en paralelo." },
            { icon: Bell, title: "Alertas de alta intención", desc: "Cuando aparece un lead con score 8+, te notificamos al instante por email." },
            { icon: TrendingUp, title: "Tracking de conversión", desc: "Marca leads como contactado, convertido o ignorado. Medí tu tasa de conversión." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition-colors">
              <Icon size={24} className="text-violet-500 mb-4" />
              <h4 className="font-semibold mb-2">{title}</h4>
              <p className="text-sm text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-20 max-w-4xl mx-auto">
        <h3 className="text-2xl font-bold text-center mb-12">Precios simples</h3>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Free", price: "$0", features: ["3 keywords", "Scan diario", "Leads básicos"], cta: "Empezar gratis", highlight: false },
            { name: "Starter", price: "$29", features: ["10 keywords", "Scan cada 6h", "AI scoring", "Respuestas sugeridas"], cta: "Elegir Starter", highlight: true },
            { name: "Pro", price: "$129", features: ["Keywords ilimitadas", "Todo de Starter", "Alertas email", "Soporte prioritario"], cta: "Elegir Pro", highlight: false },
          ].map(({ name, price, features, cta, highlight }) => (
            <div key={name} className={`rounded-xl p-6 border ${highlight ? "bg-violet-600/10 border-violet-600/50" : "bg-zinc-900 border-zinc-800"}`}>
              <h4 className="font-semibold mb-1">{name}</h4>
              <p className="text-3xl font-bold mb-4">{price}<span className="text-sm text-zinc-500 font-normal">/mes</span></p>
              <ul className="space-y-2 mb-6">
                {features.map((f) => (
                  <li key={f} className="text-sm text-zinc-400 flex gap-2"><span className="text-violet-500">-</span> {f}</li>
                ))}
              </ul>
              <Link href="/login" className={`block text-center px-4 py-2 rounded-lg text-sm font-medium ${highlight ? "bg-violet-600 hover:bg-violet-700" : "bg-zinc-800 hover:bg-zinc-700"}`}>{cta}</Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-800 px-6 py-8 text-center text-sm text-zinc-500">
        <p>LeadRadar by <span className="text-zinc-400 font-medium">Ubrabyte</span> - {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
