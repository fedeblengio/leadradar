"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Radar, Target, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/monitors", label: "Monitores", icon: Radar },
  { href: "/dashboard/leads", label: "Leads", icon: Target },
  { href: "/dashboard/settings", label: "Config", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex flex-col w-60 bg-zinc-900 border-r border-zinc-800 p-4 gap-1">
      <h1 className="text-xl font-bold text-violet-500 mb-6 px-3">LeadRadar</h1>
      {links.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href}
          className={cn("flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
            pathname === href ? "bg-violet-600/20 text-violet-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800")}>
          <Icon size={18} />
          {label}
        </Link>
      ))}
    </aside>
  );
}
