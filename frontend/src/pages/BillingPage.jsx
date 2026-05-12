import { CreditCard, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const plans = [
  { name: 'Basic', price: '$29', period: '/mo', features: ['Up to 5 zones', '100 incidents/mo', 'Email alerts', 'Basic analytics', '2 users'], current: false },
  { name: 'Pro', price: '$79', period: '/mo', features: ['Up to 20 zones', 'Unlimited incidents', 'SMS + Email alerts', 'Advanced analytics', '10 users', 'API access'], current: true },
  { name: 'Enterprise', price: '$199', period: '/mo', features: ['Unlimited zones', 'Unlimited incidents', 'All alert channels', 'Custom reports', 'Unlimited users', 'Priority support', 'SLA guarantee'], current: false },
];

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><CreditCard className="w-5 h-5 text-blue-400" /> Billing</h1>
        <p className="text-sm text-slate-500">Manage your subscription</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div key={plan.name} className={cn(
            'bg-[#161b22] border rounded-xl p-6 relative transition-all',
            plan.current ? 'border-blue-500/50 shadow-lg shadow-blue-500/10' : 'border-white/5 hover:border-white/10'
          )}>
            {plan.current && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase">Current</div>
            )}
            <h3 className="text-lg font-bold text-white">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-3xl font-bold text-white">{plan.price}</span>
              <span className="text-sm text-slate-500">{plan.period}</span>
            </div>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-slate-400">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <button className={cn(
              'w-full h-9 rounded-lg text-sm font-medium mt-6 transition-colors',
              plan.current ? 'bg-white/5 text-slate-400 cursor-default' : 'bg-blue-600 hover:bg-blue-500 text-white'
            )}>
              {plan.current ? 'Current Plan' : 'Upgrade'}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#161b22] border border-white/5 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Payment Method</h3>
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
          <CreditCard className="w-5 h-5 text-slate-400" />
          <div>
            <p className="text-sm text-white">•••• •••• •••• 4242</p>
            <p className="text-xs text-slate-500">Expires 12/2027</p>
          </div>
        </div>
      </div>
    </div>
  );
}
