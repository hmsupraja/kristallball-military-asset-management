import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Transfers() {
  const { user } = useAuth();
  const [meta, setMeta] = useState(null);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ fromBaseId: user.baseId || 1, toBaseId: 2, equipmentTypeId: 1, quantity: 5 });
  const [message, setMessage] = useState("");

  async function load() {
    const [inventory, transfers] = await Promise.all([api.get("/assets/inventory"), api.get("/transfers")]);
    setMeta(inventory.data);
    setRows(transfers.data);
  }
  useEffect(() => { load().catch(e => setMessage(e.response?.data?.message || "Load failed")); }, []);

  async function submit(e) {
    e.preventDefault();
    try { await api.post("/transfers", form); setMessage("Transfer completed atomically."); await load(); }
    catch (e) { setMessage(e.response?.data?.message || "Transfer failed"); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Transfers</h1>
      <p className="mt-1 text-sm text-slate-400">Move stock between bases using an atomic database transaction.</p>
      {message && <div className="my-4 rounded-lg bg-slate-900 p-3 text-sm text-cyan-300">{message}</div>}

      <form onSubmit={submit} className="mt-6 grid gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5 md:grid-cols-4">
        <select value={form.fromBaseId} onChange={e => setForm({ ...form, fromBaseId: Number(e.target.value) })} className="rounded-lg border border-slate-700 bg-slate-950 p-3">
          {meta?.bases.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={form.toBaseId} onChange={e => setForm({ ...form, toBaseId: Number(e.target.value) })} className="rounded-lg border border-slate-700 bg-slate-950 p-3">
          {meta?.bases.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={form.equipmentTypeId} onChange={e => setForm({ ...form, equipmentTypeId: Number(e.target.value) })} className="rounded-lg border border-slate-700 bg-slate-950 p-3">
          {meta?.equipmentTypes.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} className="rounded-lg border border-slate-700 bg-slate-950 p-3" />
        <button className="rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 md:col-span-4">Execute Transfer</button>
      </form>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-slate-400"><tr><th className="p-4">Date</th><th className="p-4">From</th><th className="p-4">To</th><th className="p-4">Equipment</th><th className="p-4">Qty</th></tr></thead>
          <tbody>{rows.map(r => <tr key={r.id} className="border-b border-slate-800/70"><td className="p-4">{new Date(r.transferredAt).toLocaleString()}</td><td className="p-4">{r.fromBase.name}</td><td className="p-4">{r.toBase.name}</td><td className="p-4">{r.equipmentType.name}</td><td className="p-4 font-semibold">{r.quantity}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
