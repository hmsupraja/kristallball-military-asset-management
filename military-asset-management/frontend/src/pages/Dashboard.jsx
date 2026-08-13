import { useEffect, useState } from "react";
import { PackageOpen, ArrowRightLeft, TrendingDown, Boxes } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import api from "../services/api";
import StatCard from "../components/StatCard";
import NetMoveModal from "../components/NetMoveModal";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({
    baseId: user?.baseId || "",
    equipmentTypeId: "",
    startDate: "",
    endDate: ""
  });
  const [showMovement, setShowMovement] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setError("");
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );
      const response = await api.get("/assets/inventory", { params });
      setData(response.data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load dashboard");
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (user?.baseId && user.role !== "ADMIN") {
      setFilters(prev => ({ ...prev, baseId: user.baseId }));
    }
  }, [user]);

  if (error) return <div className="rounded-lg bg-red-950/50 p-4 text-red-300">{error}</div>;
  if (!data) return <div className="text-slate-400">Loading dashboard...</div>;

  const chart = [
    { name: "Opening", value: data.summary.opening },
    { name: "Purchases", value: data.summary.purchases },
    { name: "Transfers In", value: data.summary.transfersIn },
    { name: "Transfers Out", value: data.summary.transfersOut },
    { name: "Assigned", value: data.summary.assigned },
    { name: "Expended", value: data.summary.expended },
    { name: "Closing", value: data.summary.closing }
  ];

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-white">Operational Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time opening balance, movements, assignments and expenditure.
        </p>
      </div>

      <div className="mb-6 grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 md:grid-cols-4">
        {user?.role === "ADMIN" && (
          <select
            value={filters.baseId}
            onChange={e => setFilters({ ...filters, baseId: e.target.value })}
            className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
          >
            <option value="">All Bases</option>
            {data.bases.map(base => <option key={base.id} value={base.id}>{base.name}</option>)}
          </select>
        )}

        <select
          value={filters.equipmentTypeId}
          onChange={e => setFilters({ ...filters, equipmentTypeId: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
        >
          <option value="">All Equipment</option>
          {data.equipmentTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
        </select>

        <input
          type="date"
          value={filters.startDate}
          onChange={e => setFilters({ ...filters, startDate: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
        />

        <input
          type="date"
          value={filters.endDate}
          onChange={e => setFilters({ ...filters, endDate: e.target.value })}
          className="rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm"
        />

        <button
          onClick={load}
          className="rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 md:col-span-4"
        >
          Apply Filters
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Opening Balance" value={data.summary.opening} icon={PackageOpen} />
        <button onClick={() => setShowMovement(true)} className="text-left">
          <StatCard title="Net Movement • Click for detail" value={data.summary.netMovement} icon={ArrowRightLeft} />
        </button>
        <StatCard title="Expended" value={data.summary.expended} icon={TrendingDown} />
        <StatCard title="Closing Balance" value={data.summary.closing} icon={Boxes} />
      </div>

      {showMovement && (
        <NetMoveModal
          metrics={data.summary}
          onClose={() => setShowMovement(false)}
        />
      )}

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="mb-4 font-semibold text-white">Inventory Flow</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart}>
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Bar dataKey="value" fill="#22d3ee" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="p-4">Base</th>
              <th className="p-4">Equipment</th>
              <th className="p-4">Category</th>
              <th className="p-4">Current Stock</th>
            </tr>
          </thead>
          <tbody>
            {data.assets.map(asset => (
              <tr key={asset.id} className="border-b border-slate-800/70">
                <td className="p-4">{asset.base.name}</td>
                <td className="p-4">{asset.equipmentType.name}</td>
                <td className="p-4 text-slate-400">{asset.equipmentType.category}</td>
                <td className="p-4 font-semibold">{asset.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
