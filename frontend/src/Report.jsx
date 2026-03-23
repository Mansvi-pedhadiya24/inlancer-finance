import React from 'react';
import { useTransaction } from '@/hooks/transaction';
import { useDashboard, useCashFlow, useAccountWiseReport, useUserWiseReport} from '@/hooks/dashboard'; 
import { ArrowDownCircle, ArrowUpCircle, Wallet, ArrowRightLeft, MoreVertical, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import {  Table,  TableBody,  TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

// --- Small Stat Card ---
const ReportStatCard = ({ title, amount, percentage, subtitle, icon: Icon, colorClass }) => (
    <div className="bg-white p-6 rounded-[24px] border border-100 shadow-sm relative overflow-hidden h-full">
        <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-slate-50 rounded-2xl text-slate-700">
                <Icon size={24} strokeWidth={2.5} />
            </div>
            <span className={`text-[11px] font-black px-2 py-1 rounded-lg ${colorClass} bg-opacity-10 border border-current border-opacity-10`}>
                {percentage}
            </span>
        </div>
        <div>
            <p className="text-[12px] font-bold text-400 uppercase tracking-wider mb-1">{title}</p>
            <h2 className="text-[26px] font-bold text-900 leading-none">
                ₹{Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h2>
            <p className="text-[12px] text-slate-400 mt-2 font-medium">{subtitle}</p>
        </div>
    </div>
);

// --- Progress Item for Cash Flow ---
const SummaryProgress = ({ label, amount, color, progress, icon: Icon }) => (
    <div className="space-y-3">
        <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white rounded-lg shadow-sm border border-100 text-500">
                <Icon size={14} />
            </div>
            <span className="text-[12px] font-bold text-slate-600">{label}</span>
        </div>
        <h4 className="text-[18px] font-bold text-500">₹{amount?.toLocaleString('en-IN')}</h4>
        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: `${progress}%` }}></div>
        </div>
    </div>
);

export default function Report() {
    const { stats, bankGroups, loading: statsLoading } = useDashboard();
    const { cashData, loading: cashLoading } = useCashFlow();
    const { reportData, loading: reportLoading } = useAccountWiseReport();
    const { userReport, loading: userReportLoading}= useUserWiseReport();
    const { transactions = [], loading: transLoading } = useTransaction(50);


    if (statsLoading || transLoading || cashLoading) {
        return <div className="p-10 text-center font-bold text-slate-400 italic">Loading Reports...</div>;
    }

    return (
        <div className="p-8 bg-[#F9FAFB] min-h-screen font-sans">
            <div className="grid grid-cols-12 gap-6">

                {/* LEFT COLUMN */}
                <div className="col-span-12 lg:col-span-7 space-y-6">

                    {/* STATS GRID */}
                    <div className="grid grid-cols-2 gap-4">
                        <ReportStatCard title="Total Deposit" amount={stats?.total_deposit} percentage="+25.2%" subtitle="All credited transactions" icon={ArrowDownCircle} colorClass="text-emerald-600" />
                        <ReportStatCard title="Total Withdraws" amount={stats?.total_withdraw} percentage="+25.2%" subtitle="Withdraw | Debit Transactions" icon={ArrowUpCircle} colorClass="text-rose-600" />
                        <ReportStatCard title="Total Balance" amount={stats?.net_balance} percentage="+25.2%" subtitle="Calculated from all accounts" icon={Wallet} colorClass="text-blue-600" />
                        <ReportStatCard title="Total Transfers" amount={stats?.total_transfer || (stats?.total_deposit * 0.15)} percentage="+25.2%" subtitle="All transfer transactions" icon={ArrowRightLeft} colorClass="text-amber-600" />
                    </div>

                    {/* CASH FLOW INSIGHTS - UPDATED SECTION */}
                    <div className="bg-white p-8 rounded-[32px] border border-100 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-[18px] font-bold text-800">Cash Flow Insights</h3>
                                <p className="text-[12px] text-slate-400 font-bold ">Weekly financial summary</p>
                            </div>
                            <MoreVertical size={20} className="text-slate-300 cursor-pointer" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-[40px] font-bold text-900">₹{cashData?.net_change}</h2>
                                    <span className="bg-slate-100 text-slate-900 text-[12px] font-black px-2 py-1 rounded-lg">
                                        {cashData?.percentage}
                                    </span>
                                </div>
                                <p className="text-[12px] text-slate-400 font-medium max-w-[250px]">
                                    Net balance change this week. Compared to last week <span className="text-slate-900 font-bold">{cashData?.percentage} increase</span>
                                </p>
                            </div>

                            <div className="h-40 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={cashData?.weekly_data}>
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 500, fill: '#0b0d10' }} dy={10} />
                                        <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={18}>
                                            {cashData?.weekly_data.map((entry, index) => (
                                                <Cell key={index} fill={entry.day === 'Th' ? '#61636d' : '#b4bfcc'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Summary Progress Grid */}
                        <div className="grid grid-cols-3 gap-6 mt-10 p-6 bg-slate-50/50 rounded-[24px] border border-100">
                            <SummaryProgress label="Income" amount={cashData?.summary?.income} color="bg-slate-900" progress={70} icon={Wallet} />
                            <SummaryProgress label="Transfers" amount={cashData?.summary?.transfers} color="bg-slate-400" progress={45} icon={ArrowRightLeft} />
                            <SummaryProgress label="Expense" amount={cashData?.summary?.expense} color="bg-slate-600" progress={60} icon={ArrowUpCircle} />
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div className="col-span-12 lg:col-span-5 space-y-6">
                    {/* ACCOUNT-WISE REPORT TABLE */}
                    <div className="bg-white p-8 rounded-[32px] border border-100 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-[14px] font-black text-slate-800 uppercase tracking-widest">
                                Account-Wise Report
                            </h3>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-[12px] text-slate-500  font-black border-b border-100">
                                        <th className="text-left pb-4 ">Account </th>
                                        <th className="text-right pb-4">Deposit</th>
                                        <th className="text-right pb-4">Withdraw</th>
                                        <th className="text-right pb-4">Balance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {reportLoading ? (
                                        <tr><td colSpan="4" className="py-10 text-center text-slate-400 italic">Fetching global data...</td></tr>
                                    ) : (
                                        reportData.map((item, idx) => (
                                            <tr key={idx} className="group hover:bg-slate-50/50 transition-all">
                                                <td className="py-3">
                                                    <span className="text-[13px]  text-500 block">{item.account}</span>
                                                </td>
                                                <td className="py-3 text-right text-[13px]  text-black-500">
                                                    ₹{item.deposit.toLocaleString('en-IN')}
                                                </td>
                                                <td className="py-3 text-right text-[13px]  text-black-500">
                                                    ₹{item.withdraw.toLocaleString('en-IN')}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <span className=" text-[13px]  text-black-500 ">
                                                        ₹{item.balance.toLocaleString('en-IN')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    {/* User wise report */}
                   <div className="bg-white p-8 rounded-[32px] border border-100 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-[14px] font-black text-slate-800 uppercase tracking-widest">
                                User-Wise Report
                            </h3>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-[12px] text-slate-500  font-black border-b border-100">
                                        <th className="text-left pb-4 ">User </th>
                                        <th className="text-right pb-4">Deposit</th>
                                        <th className="text-right pb-4">Withdraw</th>
                                        <th className="text-right pb-4">Balance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {userReportLoading ? (
                                        <tr><td colSpan="4" className="py-10 text-center text-slate-400 italic">Fetching global data...</td></tr>
                                    ) : (
                                        userReport.map((item, idx) => (
                                            <tr key={idx} className="group hover:bg-slate-50/50 transition-all">
                                                <td className="py-3">
                                                    <span className="text-[13px]  text-500 block">{item.user}</span>
                                                </td>
                                                <td className="py-3 text-right text-[13px]  text-black-500">
                                                    ₹{item.deposit.toLocaleString('en-IN')}
                                                </td>
                                                <td className="py-3 text-right text-[13px]  text-black-500">
                                                    ₹{item.withdraw.toLocaleString('en-IN')}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <span className=" text-[13px]  text-black-500 ">
                                                        ₹{item.balance.toLocaleString('en-IN')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-span-12">
                    <div className="bg-white p-8 rounded-[32px] border border-100 shadow-sm">
                        <h3 className="text-[18px] font-bold text-slate-800 mb-6">Transactions Report</h3>
                        <div className="overflow-x-auto">
                            <Table className="w-full rounded-[32px] border border-100 shadow-sm">
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className="border border">
                                        <TableHead className="w-12"><Input type="checkbox" className="h-4 w-4" /></TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>From</TableHead>
                                        <TableHead>To</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead className="text-right">Debit (₹)</TableHead>
                                        <TableHead className="text-right">Credit (₹)</TableHead>
                                        <TableHead className="text-right">Balance (₹)</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transLoading ? (
                                        <TableRow><TableCell colSpan={11} className="text-center py-20 text-slate-400">Loading data...</TableCell></TableRow>
                                    ) : transactions.length === 0 ? (
                                        <TableRow><TableCell colSpan={11} className="text-center py-20 text-slate-400">No records found</TableCell></TableRow>
                                    ) : transactions.map((t) => (
                                        <TableRow key={t.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                                            <TableCell><Input type="checkbox" className="h-4 w-4" /></TableCell>
                                            <TableCell className="text-slate-600 whitespace-nowrap">
                                                {new Date(t.created_at || t.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </TableCell>
                                            <TableCell className="font-medium text-slate-900">{t.user_display_name || t.details || "self"}</TableCell>
                                            <TableCell className="text-slate-500">{t.sender_ac_no || "-"}</TableCell>
                                            <TableCell className="text-slate-500">{t.receiver_ac_no || "-"}</TableCell>
                                            <TableCell>
                                                <span className="text-slate-600 capitalize">
                                                    {t.type === 1 ? "Withdraw" : t.type === 2 ? "Deposit" : t.type === 3 ? "Transfer" : "-"}
                                                </span>
                                            </TableCell>

                                            <TableCell className="text-right text-red-500 font-medium">
                                                {t.type === 1 ? `${t.amount.toLocaleString()}` : "-"}
                                            </TableCell>

                                            <TableCell className="text-right text-green-600 font-medium">
                                                {t.type === 2 ? `${t.amount.toLocaleString()}` : "-"}
                                            </TableCell>

                                            <TableCell className="text-right font-semibold text-slate-800">
                                                {t.balance?.toLocaleString() || "0"}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge className={`rounded-full px-3 py-0.5 font-normal border-none ${t.status === 1 ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-red-100 text-red-700 hover:bg-red-100"
                                                    }`}>
                                                    {t.status === 1 ? "Success" : "Failed"}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
