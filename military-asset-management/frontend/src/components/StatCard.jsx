export default function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>
        {Icon && <Icon size={20} className="text-cyan-400" />}
      </div>
      <div className="mt-3 text-3xl font-bold text-white">{value.toLocaleString()}</div>
    </div>
  );
}
