import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-5 backdrop-blur">
      <div>
        <div className="font-semibold text-white">Military Asset Management</div>
        <div className="text-xs text-slate-500">{user?.base || "All Bases"}</div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm text-white">{user?.username}</div>
          <div className="text-xs text-cyan-400">{user?.role}</div>
        </div>
        <button onClick={logout} className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
