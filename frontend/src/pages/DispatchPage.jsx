import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dispatchApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Truck, Plus, Radio } from 'lucide-react';
import { useState } from 'react';

const statusColors = {
  available: 'bg-green-500/10 text-green-400',
  dispatched: 'bg-yellow-500/10 text-yellow-400',
  on_scene: 'bg-blue-500/10 text-blue-400',
  returning: 'bg-purple-500/10 text-purple-400',
  off_duty: 'bg-gray-500/10 text-gray-400',
};

const typeEmoji = { police: '🚔', ambulance: '🚑', fire: '🚒', tow_truck: '🛻', traffic_control: '🚧' };

export default function DispatchPage() {
  const queryClient = useQueryClient();
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [orderForm, setOrderForm] = useState({ incident_id: '', dispatch_unit_id: '', priority: 'medium', notes: '' });

  const { data: unitsData, isLoading: unitsLoading } = useQuery({
    queryKey: ['dispatch-units'],
    queryFn: () => dispatchApi.units(),
    refetchInterval: 10000,
  });

  const { data: ordersData } = useQuery({
    queryKey: ['dispatch-orders'],
    queryFn: () => dispatchApi.orders({ per_page: 20 }),
  });

  const createOrderMutation = useMutation({
    mutationFn: (data) => dispatchApi.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatch-units'] });
      queryClient.invalidateQueries({ queryKey: ['dispatch-orders'] });
      setShowNewOrder(false);
      setOrderForm({ incident_id: '', dispatch_unit_id: '', priority: 'medium', notes: '' });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: ({ id, data }) => dispatchApi.updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatch-units'] });
      queryClient.invalidateQueries({ queryKey: ['dispatch-orders'] });
    },
  });

  const units = unitsData?.data || [];
  const orders = ordersData?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2"><Truck className="w-5 h-5 text-blue-400" /> Emergency Dispatch</h1>
          <p className="text-sm text-slate-500">Manage dispatch units and orders</p>
        </div>
        <button onClick={() => setShowNewOrder(!showNewOrder)}
          className="flex items-center gap-2 h-9 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg">
          <Plus className="w-4 h-4" /> New Order
        </button>
      </div>

      {showNewOrder && (
        <div className="bg-[#161b22] border border-white/5 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Create Dispatch Order</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Incident ID</label>
              <input type="number" value={orderForm.incident_id} onChange={(e) => setOrderForm({ ...orderForm, incident_id: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Unit</label>
              <select value={orderForm.dispatch_unit_id} onChange={(e) => setOrderForm({ ...orderForm, dispatch_unit_id: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none appearance-none cursor-pointer">
                <option value="">Select unit</option>
                {units.filter(u => u.status === 'available').map(u => <option key={u.id} value={u.id}>{u.unit_name} ({u.type})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Priority</label>
              <select value={orderForm.priority} onChange={(e) => setOrderForm({ ...orderForm, priority: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none appearance-none cursor-pointer">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <button onClick={() => createOrderMutation.mutate(orderForm)} disabled={createOrderMutation.isPending || !orderForm.incident_id || !orderForm.dispatch_unit_id}
            className="h-9 px-4 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg disabled:opacity-50">
            Dispatch
          </button>
        </div>
      )}

      {/* Units Grid */}
      <div>
        <h2 className="text-sm font-semibold text-white mb-3">Units ({units.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {units.map((unit) => (
            <div key={unit.id} className="bg-[#161b22] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{typeEmoji[unit.type] || '🚗'}</span>
                <span className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize', statusColors[unit.status])}>{unit.status}</span>
              </div>
              <p className="text-sm font-medium text-white">{unit.unit_name}</p>
              <p className="text-xs text-slate-500">{unit.unit_code} · {unit.type?.replace('_', ' ')}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Orders */}
      <div>
        <h2 className="text-sm font-semibold text-white mb-3">Recent Orders</h2>
        <div className="bg-[#161b22] border border-white/5 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">ID</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Unit</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-white">#{order.id}</td>
                  <td className="px-4 py-3 text-slate-400">{order.dispatch_unit?.unit_name || 'N/A'}</td>
                  <td className="px-4 py-3"><span className="text-xs capitalize text-slate-400">{order.priority}</span></td>
                  <td className="px-4 py-3"><span className={cn('text-xs px-2 py-0.5 rounded-full capitalize', statusColors[order.status] || statusColors.available)}>{order.status}</span></td>
                  <td className="px-4 py-3">
                    {order.status === 'dispatched' && (
                      <button onClick={() => updateOrderMutation.mutate({ id: order.id, data: { status: 'on_scene' } })}
                        className="text-xs text-blue-400 hover:text-blue-300">On Scene</button>
                    )}
                    {order.status === 'on_scene' && (
                      <button onClick={() => updateOrderMutation.mutate({ id: order.id, data: { status: 'completed' } })}
                        className="text-xs text-green-400 hover:text-green-300">Complete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
