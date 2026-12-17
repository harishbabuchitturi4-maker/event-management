export default function AnalyticsBarChart({ title, subtitle, items = [], valueSuffix = '' }) {
  const maxVal = Math.max(1, ...items.map((item) => item.value || 0));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card">
      <div className="mb-5">
        <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400 py-8 text-center">No analytics data yet.</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const pct = Math.max(4, Math.round(((item.value || 0) / maxVal) * 100));
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700 truncate max-w-[65%]">{item.label}</span>
                  <span className="text-slate-900 font-bold">
                    {item.displayValue ?? `${item.value}${valueSuffix}`}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-500 transition-all duration-500"
                    style={{ width: `${item.value === 0 ? 0 : pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
