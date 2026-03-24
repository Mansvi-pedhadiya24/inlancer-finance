import React from 'react';
import { useDashboard, useRecentTransactions } from '@/hooks/dashboard';
import { Wallet, ArrowDownCircle, ArrowUpCircle, MoreVertical } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, PieChart, Pie, Cell, Tooltip, AreaChart, Area, LabelList } from 'recharts';

// --- Right Sidebar Account Card ---

const SidebarAccountCard = ({ name, total, count,history }) => (
  <div className="bg-white p-5 rounded-[20px] border border-100 shadow-sm mb-4">
    <div className="flex justify-between items-start mb-2">
      <div>
        <span className="text-[14px] font-bold text-500 uppercase tracking-tighter">{name}</span>
        <h4 className="text-[16px] font-black text-slate-900 mt-1">₹{total?.toLocaleString('en-IN')}</h4>
      </div>
      <button className="text-[12px] font-bold text-slate-400 hover:text-slate-800 transition-colors">View report</button>
    </div>
    <div className="h-12 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history || []}>
            <Area 
              type="monotone" 
              dataKey="v" 
              stroke="#111" 
              fill='#b8c0c8'
              strokeWidth={2} 
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
    </div>
    <div className="mt-2 text-[12px] text-slate-400 font-bold uppercase tracking-tight">
      {count} accounts
    </div>
  </div>
);

// --- Top Stat Cards ---
const StatCard = ({ title, amount, icon: Icon, colorClass, bgClass, percentage, subtitle }) => (
  <div className="bg-white p-6 rounded-[24px] border border-100 shadow-sm relative overflow-hidden">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2.5 rounded-xl ${bgClass} ${colorClass}`}>
        <Icon size={20} />
      </div>
      <span className={`text-[10px] font-black px-2 py-1 rounded-md ${colorClass} bg-opacity-10 border border-current border-opacity-10`}>
        {percentage}
      </span>
    </div>
    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{title}</p>
    <h2 className="text-[24px] font-black text-slate-900 mt-1">₹{Number(amount || 0).toLocaleString('en-IN')}</h2>
    <p className="text-[9px] text-slate-400 mt-1 font-medium">{subtitle}</p>
  </div>
);

export default function Dashboard() {

  const { stats, bankGroups, subAccounts, loading: statsLoading } = useDashboard();
  const { transactions, loading: transLoading } = useRecentTransactions(5);
  const currentMonthLabel = new Date().toLocaleString('en-us', { month: 'short' });

  const barData = React.useMemo(() => {
    if (!transactions || transactions.length === 0) return [];

    const monthsMap = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    transactions.forEach(item => {
      const date = new Date(item.date || item.created_at);
      const monthName = monthNames[date.getMonth()];

      if (!monthsMap[monthName]) {
        monthsMap[monthName] = 0
      }
      monthsMap[monthName] += Number(item.amount || 0);
    });

    return monthNames
      .filter(m => monthsMap[m] !== undefined)
      .map(m => ({
        n: m,
        v: monthsMap[m] >= 1000 ? monthsMap[m] / 1000 : monthsMap[m]
      }));
  }, [transactions]);


  // 1. Weekly Overview (Pie Chart)
  const weeklyPieData = [
    { name: 'Deposit', value: Number(stats?.total_deposit || 0), color: '#504d4d' },
    { name: 'Withdrawal', value: Number(stats?.total_withdraw || 0), color: '#6f7783' },
    { name: 'net balance', value: Number(stats?.net_balance || 0) * 0.1, color: '#abc2e0' },
  ];

  if (statsLoading || transLoading) return <div className="p-10 text-center font-bold text-slate-400 italic">Loading Dashboard...</div>;


  return (
    <div className="p-8 bg-[#F9FAFB] min-h-screen flex gap-8 font-sans">
      <div className="flex-1 space-y-8">

        {/* TOP STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Balance" amount={stats?.net_balance} icon={Wallet} percentage="+2.5%" colorClass="text-blue-600" bgClass="bg-blue-50" subtitle="Total current balance" />
          <StatCard title="Total Deposit" amount={stats?.total_deposit} icon={ArrowDownCircle} percentage="+12.4%" colorClass="text-emerald-600" bgClass="bg-emerald-50" subtitle="Total incoming" />
          <StatCard title="Total Withdraws" amount={stats?.total_withdraw} icon={ArrowUpCircle} percentage="-3.1%" colorClass="text-rose-600" bgClass="bg-rose-50" subtitle="Total outgoing" />
        </div>

        {/* CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pie Chart: Weekly Overview */}
          <div className="lg:col-span-5 bg-white p-8 rounded-[32px] border border-100 shadow-sm relative">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-[16px] font-bold text-200 uppercase tracking-tight">Total Transaction <span className="block text-[12px] text-slate-400 font-bold normal-case mt-0.5">Weekly overview</span></h3>
              <MoreVertical size={18} className="text-slate-300 cursor-pointer" />
            </div>
            <div className="flex items-center gap-4">
              <div className="h-52 w-52 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={weeklyPieData} innerRadius={65} outerRadius={85} dataKey="value" paddingAngle={5}>
                      {weeklyPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute text-center">
                  <span className="text-[18px] font-black text-slate-900 block">₹{Number(stats?.net_balance || 0).toLocaleString()}</span>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Net Profit</span>
                </div>
              </div>
              <div className="flex-1 space-y-4">
                {weeklyPieData.map((item, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: item.color }}></div>
                      <span className="text-[12px]  ">{item.name}</span>
                    </div>
                    <span className="text-[12px]  text-slate-400 ml-4">₹{item.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar Chart: Monthly Overview (Variable Fixed) */}
          <div className="lg:col-span-7 bg-white p-8 rounded-[32px] border border-100 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-[14px] font-bold text-500 uppercase tracking-tight">
                Total Transaction <span className="block text-[12px] text-slate-400 font-bold normal-case mt-0.5">Monthly overview</span>
              </h3>
              <MoreVertical size={18} className="text-slate-300 cursor-pointer" />
            </div>

            <div className="h-64 w-full">
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 30, right: 10, left: 10, bottom: 0 }}>
                    <XAxis
                      dataKey="n"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }}
                      dy={10}
                    />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="v" radius={[10, 10, 10, 10]} barSize={35}>
                      <LabelList
                        dataKey="v"
                        position="top"
                        formatter={(val) => `₹${val.toFixed(1)}k`}
                        style={{ fontSize: '11px', fontWeight: '900', fill: '#1e293b' }}
                      />
                      {barData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.n === currentMonthLabel ? '#565252' : '#f1f5f9'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-300 italic text-[12px]">
                  No transactions found to generate monthly overview.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RECENT TRANSACTIONS TABLE */}
        <div className="bg-white p-8 rounded-[32px] border border-100 shadow-sm">
          <h3 className="text-[14px] font-black text-slate-800 uppercase tracking-tight mb-8">Recent Transaction</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-[14px] font-black text-slate-400 border-b border-100 tracking-[0.1em]">
                  <th className="pb-5 pl-2 text-left"><input type="checkbox" className="rounded-sm border-slate-200" /></th>
                  <th className="pb-5 text-left">Date Time</th>
                  <th className="pb-5 text-left">ID</th>
                  <th className="pb-5 text-left">Details</th>
                  <th className="pb-5 text-right">Debit (₹)</th>
                  <th className="pb-5 text-right">Credit (₹)</th>
                  <th className="pb-5 text-right">Balance (₹)</th>
                  <th className="pb-5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-100">
                {transactions.map((item) => (
                  <tr key={item.id} className="text-[11px] font-black text-slate-600 hover:bg-slate-50/50 transition-colors group">
                    <td className="py-5 pl-2"><input type="checkbox" className="rounded-sm border-slate-50" /></td>
                    <td className="py-5 text-500 ">{new Date(item.date || item.created_at).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</td>
                    <td className="py-5 text-slate-400 font-bold">{item.id}</td>
                    <td className="py-5 font-bold text-[14px]">{item.details}</td>
                    <td className="py-5 text-right font-bold text-500">{item.type === 1 ? item.amount.toLocaleString() : '0.00'}</td>
                    <td className="py-5 text-right text-500">{item.type === 2 ? item.amount.toLocaleString() : '0.00'}</td>
                    <td className="py-5 text-right text-1000">₹{item.balance?.toLocaleString() || '0.00'}</td>
                    <td className="py-5 text-center">
                      <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${item.status === 1 ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        item.status === 2 ? 'bg-amber-50 text-amber-500 border border-amber-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                        }`}>
                        {item.status === 1 ? 'Success' : item.status === 2 ? 'Pending' : 'Failed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="w-[320px] shrink-0">
        {/* <h3 className="text-[12px] font-black text-slate-900 uppercase tracking-widest mb-6">
          Accounts Overview
        </h3> */}
        <div className="sticky top-8">
          {bankGroups && bankGroups.length > 0 ? (
            bankGroups.map((group) => (
              <SidebarAccountCard
                key={group.name}
                name={group.name}
                total={group.total_balance}
                count={group.account_count}
                history={group.history}
              />
            ))
          ) : (
            <p className="text-slate-400 text-[11px] italic">No bank accounts found</p>
          )}
        </div>
      </div>
    </div>
  );
}