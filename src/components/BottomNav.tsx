import { useLocation } from "wouter";
import { LayoutDashboard, Dumbbell, Play, Trophy, HeartPulse, BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { path: "/",            label: "Dashboard",  Icon: LayoutDashboard },
  { path: "/treinos",     label: "Treinos",    Icon: Dumbbell },
  { path: "/videos",      label: "Vídeos",     Icon: Play },
  { path: "/campeonatos", label: "Títulos",    Icon: Trophy },
  { path: "/saude",       label: "Saúde",      Icon: HeartPulse },
  { path: "/treinador",   label: "Coach IA",   Icon: BrainCircuit },
];

export default function BottomNav() {
  const [location, navigate] = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50"
      style={{
        background: "linear-gradient(to top, #0A0A0A 80%, transparent)",
        borderTop: "1px solid rgba(245,183,0,0.12)",
      }}
    >
      <div className="flex items-center justify-around px-2 pb-safe">
        {NAV_ITEMS.map(({ path, label, Icon }) => {
          const active = location === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                "flex flex-col items-center gap-0.5 py-3 px-2 rounded-xl transition-all min-w-[52px]",
                active ? "opacity-100" : "opacity-40 hover:opacity-60"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-lg transition-all",
                active && "bg-[rgba(245,183,0,0.12)]"
              )}>
                <Icon
                  size={20}
                  strokeWidth={active ? 2.5 : 1.8}
                  color={active ? "#F5B700" : "#FFFFFF"}
                />
              </div>
              <span
                className="text-[9px] font-semibold uppercase tracking-wider"
                style={{ color: active ? "#F5B700" : "#B0B0B0", fontFamily: "DM Sans, sans-serif" }}
              >
                {label}
              </span>
              {active && (
                <span
                  className="absolute bottom-0 w-8 h-0.5 rounded-full"
                  style={{ background: "#F5B700", boxShadow: "0 0 8px #F5B700" }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
