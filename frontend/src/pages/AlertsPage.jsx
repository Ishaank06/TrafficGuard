import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertApi } from '@/lib/api';
import { cn, timeAgo } from '@/lib/utils';
import { Bell, X, Info, AlertTriangle, XCircle, Zap } from 'lucide-react';

const typeIcons = { info: Info, warning: AlertTriangle, danger: XCircle, critical: Zap };
const typeColors = {
  info: 'border-blue-500/20 bg-blue-500/5',
  warning: 'border-yellow-500/20 bg-yellow-500/5',
  danger: 'border-red-500/20 bg-red-500/5',
  critical: 'border-red-600/30 bg-red-600/10',
};

export default function AlertsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => alertApi.list({ per_page: 50 }),
  });

  const dismissMutation = useMutation({
    mutationFn: (id) => alertApi.dismiss(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const alerts = data?.data || [];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><Bell className="w-5 h-5 text-blue-400" /> Alerts</h1>
        <p className="text-sm text-slate-500">Notification center</p>
      </div>

      {isLoading ? [...Array(3)].map((_, i) => <div key={i} className="h-20 skeleton rounded-xl" />) :
        alerts.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No alerts</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => {
              const Icon = typeIcons[alert.type] || Info;
              return (
                <div key={alert.id} className={cn('border rounded-xl p-4 flex items-start gap-4 transition-all', typeColors[alert.type])}>
                  <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', {
                    'text-blue-400': alert.type === 'info',
                    'text-yellow-400': alert.type === 'warning',
                    'text-red-400': alert.type === 'danger',
                    'text-red-500': alert.type === 'critical',
                  })} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">{alert.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{alert.message}</p>
                      </div>
                      {alert.status === 'active' && (
                        <button onClick={() => dismissMutation.mutate(alert.id)}
                          className="p-1 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white flex-shrink-0">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full', alert.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400')}>{alert.status}</span>
                      <span className="text-[10px] text-slate-600">{timeAgo(alert.created_at)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      }
    </div>
  );
}
