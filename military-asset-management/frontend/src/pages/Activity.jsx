import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Activity() {
  const { user } = useAuth();
  const [meta, setMeta] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [form, setForm] = useState({ baseId: user.baseId || 1, equipmentTypeId: 1, quantity: 1, assignedTo: "" });
  const [exp, setExp] = useState({ baseId: user.baseId || 1, equipmentTypeId: 1, quantity: 1, reason: "" });
  const [message, setMessage] = useState("");

  async function load() {
    const [inventory, a, e] = await Promise.all([
      api.get("/assets/inventory"), api.get("/activity/assignments"), api.get("/activity/expenditures")
    ]);
    setMeta(inventory.data); setAssignments(a.data); setExpenditures(e.data);
  }
  useEffect(() => { load().catch(e => setMessage(e.response?.data?.message || "Load failed")); }, []);

  async function submitAssignment(e) {
    e.preventDefault();
    try { await api.post("/activity/assignments", form); setMessage("Assignment recorded."); await load(); }
    catch (e) { setMessage(e.response?.data?.message || "Assignment failed"); }
  }
  async function submitExpenditure(e) {
    e.preventDefault();
    try { await api.post("/activity/expenditures", exp); setMessage("Expenditure recorded."); await load(); }
    catch (e) { setMessage(e.response?.data?.message || "Expenditure failed"); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Assignments & Expenditure</h1>
      {message && <div className="my-4 rounded-lg bg-slate-900 p-3 text-sm text-cyan-300">{message}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submitAssignment} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 font-semibold">Assign Stock</h2>
          <div className="space-y-3">
            <select value={form.equipmentTypeId} onChange={e => setForm({ ...form, equipmentTypeId: Number(e.target.value) })} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3">
              {meta?.equipmentTypes.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <input value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} placeholder="Personnel / unit" className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
            <input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
            <button className="w-full rounded-lg bg-cyan-500 py-3 font-semibold text-slate-950">Record Assignment</button>
          </div>
        </form>

        <form onSubmit={submitExpenditure} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 font-semibold">Record Expenditure</h2>
          <div className="space-y-3">
            <select value={exp.equipmentTypeId} onChange={e => setExp({ ...exp, equipmentTypeId: Number(e.target.value) })} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3">
              {meta?.equipmentTypes.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <input value={exp.reason} onChange={e => setExp({ ...exp, reason: e.target.value })} placeholder="Reason" className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
            <input type="number" min="1" value={exp.quantity} onChange={e => setExp({ ...exp, quantity: Number(e.target.value) })} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3" />
            <button className="w-full rounded-lg bg-amber-400 py-3 font-semibold text-slate-950">Record Expenditure</button>
          </div>
        </form>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <History title="Assignments" rows={assignments} type="assignment" />
        <History title="Expenditures" rows={expenditures} type="expenditure" />
      </div>
    </div>
  );
}

function History({ title, rows, type }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
      <h2 className="p-4 font-semibold">{title}</h2>
      <table className="w-full text-left text-sm">
        <thead className="border-y border-slate-800 text-slate-400">
          <tr><th className="p-4">Date</th><th className="p-4">Equipment</th><th className="p-4">Quantity</th>{type === "assignment" && <th className="p-4">Assigned To</th>}</tr>
        </thead>
        <tbody>
          {rows.map(r => <tr key={r.id} className="border-b border-slate-800/70">
            <td className="p-4">{new Date(type === "assignment" ? r.assignedAt : r.expendedAt).toLocaleString()}</td>
            <td className="p-4">{r.equipmentType.name}</td>
            <td className="p-4">{r.quantity}</td>
            {type === "assignment" && <td className="p-4">{r.assignedTo}</td>}
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}
