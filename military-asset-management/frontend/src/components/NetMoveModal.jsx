export default function NetMoveModal({ metrics, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Net Movement Breakdown</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Purchases (+)</span>
            <span>{metrics.purchases}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Transfers In (+)</span>
            <span className="text-emerald-400">+{metrics.transfersIn}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Transfers Out (-)</span>
            <span className="text-red-400">-{metrics.transfersOut}</span>
          </div>
          <div className="border-t border-slate-700 pt-3">
            <div className="flex justify-between font-bold">
              <span>Total Net Movement</span>
              <span className="text-cyan-400">{metrics.netMovement}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-slate-700 py-2.5 font-medium text-white hover:bg-slate-600"
        >
          Close
        </button>
      </div>
    </div>
  );
}
