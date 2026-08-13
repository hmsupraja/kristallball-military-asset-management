import { NavLink } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, ArrowRightLeft, ClipboardList, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/purchases", "Purchases", ShoppingCart],
  ["/transfers", "Transfers", ArrowRightLeft],
  ["/activity", "Assignments & Expenditure", ClipboardList]
];

export default function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-800 bg-slate-950 p-4 md:block">
      <div className="mb-8 px-3">
        <div className="text-lg font-bold text-white">KRISTALLBALL</div>
        <div className="text-xs text-slate-500">Asset Command System</div>
      </div>

      <nav className="space-y-1">
        {links
          .filter(([path]) => path !== "/activity" || user?.role !== "LOGISTICS_OFFICER")
          .map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  isActive ? "bg-cyan-500/10 text-cyan-300" : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        {user?.role === "ADMIN" && (
          <div className="mt-6 rounded-lg border border-emerald-900 bg-emerald-950/30 p-3 text-xs text-emerald-300">
            <ShieldCheck size={16} className="mb-2" />
            Global administrator access
          </div>
        )}
      </nav>
    </aside>
  );
}
