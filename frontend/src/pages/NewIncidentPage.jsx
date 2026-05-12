import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { incidentApi } from '@/lib/api';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

const STEPS = ['Location', 'Details', 'Review'];

export default function NewIncidentPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: '', description: '', severity: 'medium', type: 'accident',
    latitude: '40.7549', longitude: '-73.9840', address: '',
    vehicles_involved: 1, casualties: 0, witness_info: '',
  });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: (data) => incidentApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      navigate('/incidents');
    },
    onError: (err) => setError(err.message || 'Failed to create incident'),
  });

  const handleSubmit = () => mutation.mutate(form);

  const inputClass = "w-full h-10 px-4 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate('/incidents')} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="text-xl font-bold text-white">Report New Incident</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i <= step ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-500'}`}>
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-xs ${i <= step ? 'text-white' : 'text-slate-500'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`w-12 h-px ${i < step ? 'bg-blue-600' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>}

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-6">
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white mb-3">Location Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Latitude</label>
                <input value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Longitude</label>
                <input value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Address</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputClass} placeholder="Street address" />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white mb-3">Incident Details</h3>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="Brief title" required />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Severity</label>
                <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  className={inputClass + ' appearance-none cursor-pointer'}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className={inputClass + ' appearance-none cursor-pointer'}>
                  <option value="accident">Accident</option>
                  <option value="breakdown">Breakdown</option>
                  <option value="road_block">Road Block</option>
                  <option value="signal_failure">Signal Failure</option>
                  <option value="construction">Construction</option>
                  <option value="flooding">Flooding</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Vehicles Involved</label>
                <input type="number" value={form.vehicles_involved} onChange={(e) => setForm({ ...form, vehicles_involved: parseInt(e.target.value) || 0 })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Casualties</label>
                <input type="number" value={form.casualties} onChange={(e) => setForm({ ...form, casualties: parseInt(e.target.value) || 0 })} className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Witness Info (optional)</label>
              <textarea value={form.witness_info} onChange={(e) => setForm({ ...form, witness_info: e.target.value })} rows={2}
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white mb-3">Review & Submit</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {Object.entries({ Title: form.title, Type: form.type, Severity: form.severity, Address: form.address || 'N/A',
                Vehicles: form.vehicles_involved, Casualties: form.casualties }).map(([k, v]) => (
                <div key={k} className="p-3 bg-white/5 rounded-lg">
                  <p className="text-xs text-slate-500">{k}</p>
                  <p className="text-white capitalize">{v}</p>
                </div>
              ))}
            </div>
            {form.description && <div className="p-3 bg-white/5 rounded-lg"><p className="text-xs text-slate-500">Description</p><p className="text-sm text-white mt-1">{form.description}</p></div>}
          </div>
        )}

        {/* Nav buttons */}
        <div className="flex justify-between mt-6 pt-4 border-t border-white/5">
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
            className="h-9 px-4 text-sm text-slate-400 hover:text-white disabled:opacity-30 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          {step < 2 ? (
            <button onClick={() => setStep(step + 1)}
              className="h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg flex items-center gap-1">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={mutation.isPending}
              className="h-9 px-6 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg flex items-center gap-1 disabled:opacity-50">
              {mutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="w-4 h-4" /> Submit</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
