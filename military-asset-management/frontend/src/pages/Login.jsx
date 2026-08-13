import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "admin_user", password: "AdminPass123!" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(form.username, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <Shield className="mx-auto mb-3 text-cyan-400" size={42} />
          <h1 className="text-2xl font-bold text-white">Kristallball</h1>
          <p className="text-sm text-slate-400">Military Asset Management System</p>
        </div>
        {error && <div className="mb-4 rounded-lg bg-red-950/50 p-3 text-sm text-red-300">{error}</div>}
        <label className="mb-1 block text-sm text-slate-300">Username</label>
        <input className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white outline-none focus:border-cyan-500"
          value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        <label className="mb-1 block text-sm text-slate-300">Password</label>
        <input type="password" className="mb-6 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white outline-none focus:border-cyan-500"
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <button className="w-full rounded-lg bg-cyan-500 py-3 font-semibold text-slate-950 hover:bg-cyan-400">Sign in</button>
        <div className="mt-5 text-xs leading-6 text-slate-500">
          Demo: admin_user / AdminPass123!<br />
          commander_alpha / CommandPass123!<br />
          logistics_officer / LogisticsPass123!
        </div>
      </form>
    </div>
  );
}
