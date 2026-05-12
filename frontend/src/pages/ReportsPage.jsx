import { FileText, Download, Calendar } from 'lucide-react';

export default function ReportsPage() {
  const reports = [
    { id: 1, name: 'Monthly Incident Summary', type: 'PDF', date: '2026-05-01', size: '2.4 MB' },
    { id: 2, name: 'Zone Congestion Report', type: 'PDF', date: '2026-04-30', size: '1.8 MB' },
    { id: 3, name: 'Dispatch Performance Q1', type: 'PDF', date: '2026-04-15', size: '3.1 MB' },
    { id: 4, name: 'Accident Analysis Report', type: 'PDF', date: '2026-04-01', size: '4.2 MB' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><FileText className="w-5 h-5 text-blue-400" /> Reports</h1>
        <p className="text-sm text-slate-500">Generate and download PDF reports</p>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Generate New Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {['Incident Summary', 'Congestion Report', 'Dispatch Report'].map((name) => (
            <button key={name} className="p-4 bg-white/5 rounded-xl border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all text-left group">
              <FileText className="w-5 h-5 text-slate-500 group-hover:text-blue-400 mb-2" />
              <p className="text-sm font-medium text-white">{name}</p>
              <p className="text-xs text-slate-500 mt-0.5">Generate PDF</p>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white">Report History</h3>
        </div>
        {reports.map((r) => (
          <div key={r.id} className="flex items-center justify-between px-4 py-3 border-b border-white/5 hover:bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center">
                <FileText className="w-4 h-4 text-red-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{r.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  <span className="text-xs text-slate-500">{r.date}</span>
                  <span className="text-xs text-slate-600">·</span>
                  <span className="text-xs text-slate-500">{r.size}</span>
                </div>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white">
              <Download className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
