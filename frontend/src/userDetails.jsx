import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Target, Wallet, CreditCard, Landmark, PiggyBank, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Button } from "@/components/ui/button";
import { useSubAccounts } from "@/hooks/subAccount";
import { useAccounts } from "@/hooks/account";
import { AddSubAccountDialog } from "@/addSubaccount";
import { userAccountService } from "@/services/user_account_services";
import { useUserAccounts } from "@/hooks/user_account";
import { transactionService } from "@/services/transaction_services";
import { AddTransactionModal } from "./addTransaction";

const ACCOUNT_TYPE_STYLES = {
  "Bank Account": { bg: "bg-[#FDFBE7]", text: "text-[#A18F2F]", icon: <Landmark size={14} />, border: "border-[#F0E9B1]" },
  "Salary Account": { bg: "bg-[#E7F8E8]", text: "text-[#4A8F4D]", icon: <Wallet size={14} />, border: "border-[#D1EED4]" },
  "Expense Account": { bg: "bg-[#FDE7E7]", text: "text-[#AF4B4B]", icon: <Target size={14} />, border: "border-[#F9D2D2]" },
  "Cash Account": { bg: "bg-[#EBE7FD]", text: "text-[#5B4FAF]", icon: <CreditCard size={14} />, border: "border-[#D6D0F9]" },
  "Wallet": { bg: "bg-[#FCE7F8]", text: "text-[#AF4B91]", icon: <PiggyBank size={14} />, border: "border-[#F8D1F0]" },
  "loan account": { bg: "bg-[#E7F3FD]", text: "text-[#4A7CAF]", icon: <CreditCard size={14} />, border: "border-[#D1E5F9]" },
};

// const chartData = [
//   { day: "10 Feb", balance: 500000 },
//   { day: "14 Feb", balance: 800000 },
//   { day: "18 Feb", balance: 1185000 },
//   { day: "22 Feb", balance: 900000 },
//   { day: "26 Feb", balance: 1000000 },
//   { day: "28 Feb", balance: 2134567 },
// ];

export function UserDetailView({ user, onBack }) {
  const userId = user?.id;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [performance, setPerformance] = useState({ total_deposit: 0, total_withdraw: 0, net_balance: 0 });
  const { accountMasters, assignNewAccount, refreshAccounts } = useUserAccounts(userId);
  const [isTransactionOpen, setIsTransactionOpen] = useState(false);



  // Hooks
  const { accountTypes, loading: typesLoading, addAccount, refreshTypes } = useAccounts(userId);
  const { subAccounts, loading, refresh } = useSubAccounts(userId);
  const grandTotal = subAccounts?.reduce((sum, sub) => sum + (Number(sub.balance) || 0), 0) || 0;

  const API = import.meta.env.VITE_API_URL;
  useEffect(() => {
    const fetchPerformance = async () => {
      if (!userId) return;
      try {
        const response = await fetch(`${API}/sub-accounts/sub-accounts/performance-summary/${userId}`);
        const data = await response.json();
        setPerformance(data);
      } catch (error) {
        console.error("Error fetching performance:", error);
      }
    };
    fetchPerformance();
  }, [userId]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const selectedAcId = formData.get("ac_id");

    if (!selectedAcId) return;

    const payload = {
      user_id: userId,
      user_name: `${user.first_name} ${user.last_name}`,
      ac_id: Number(selectedAcId),
      status: 0,
      ac_no: `100${Math.floor(Math.random() * 10000000)}`,
      ac_unique_id: String(Math.floor(Math.random() * 1000000))

    };

    console.log("Sending Payload:", payload);

    const result = await assignNewAccount(payload);
    if (result.success) {
      setIsAssignDialogOpen(false);
      refreshTypes();
    } else {
      alert("Assignment failed!");
    }
  };

  const total = performance.total_deposit + performance.total_withdraw;
  const dHeight = total > 0 ? (performance.total_deposit / total) * 100 : 0;
  const wHeight = total > 0 ? (performance.total_withdraw / total) * 100 : 0;

  const [selectedAccountId, setSelectedAccountId] = useState(null);

  const filteredSubAccounts = selectedAccountId
    ? subAccounts.filter(sub => Number(sub.ac_id) === Number(selectedAccountId))
    : [];

  const [transactions, setTransactions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedSubId, setSelectedSubId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const idToFetch = selectedSubId || selectedAccountId;

      if (!idToFetch) return;

      setLoadingHistory(true);
      try {
        const result = await transactionService.getSubHistory(idToFetch);
        if (result.status) {
          setTransactions(result.data);
        }
      } catch (error) {
        console.error("Error fetching history:", error);
        setTransactions([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [selectedSubId, selectedAccountId]);

  const selectedBankDetails = subAccounts?.find(acc => acc.id === selectedSubId);

  const currentBankDeposit = transactions
    .filter(tx => tx.type === 2)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const currentBankWithdraw = transactions
    .filter(tx => tx.type === 1)
    .reduce((sum, tx) => sum + tx.amount, 0);

  console.log("Filtered Results:", filteredSubAccounts);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black text-white p-2 rounded-lg shadow-lg text-[10px]">
          <p className="font-bold">₹{payload[0].value.toLocaleString()}</p>
          <p className="text-slate-400">{label}</p>
        </div>
      );
    }
    return null;
  };
  //charts
  const dynamicChartData = transactions && transactions.length > 0
    ? [...transactions]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(tx => ({
        day: new Date(tx.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        balance: tx.balance
      }))
    : [];
  const finalChartData = dynamicChartData.length > 0 ? dynamicChartData : [{ day: 'No Data', balance: 0 }];


  return (
    <div className=" bg-[#F8FAFC] min-h-screen w-full font-sans">
      <div className="grid grid-cols-12 gap-0 items-start">
        {/* COLUMN 1 */}
        <div className="col-span-3 border-r border-slate-100 min-h-screen">
          <div className="p-4 space-y-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="mb-2 rounded-full h-8 w-8 hover:bg-white">
              <ArrowLeft size={18} />
            </Button>

            <div className="bg-slate-200 p-5 rounded-[2rem] border border-slate-200 h-fit">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-sm text-slate-800">Bank Accounts</h3>
                <Button onClick={() => setIsDialogOpen(true)} className="h-7 px-2 text-[9px] rounded-lg bg-white text-black border border-slate-300">
                  <Plus size={10} className="mr-1" /> Add Sub Account
                </Button>
              </div>
              <div className="space-y-2">
                {filteredSubAccounts?.map((acc) => (
                  // <div key={acc.id} className="p-3 bg-white rounded-2xl flex justify-between items-center border border-slate-50 shadow-sm">
                  <div
                    key={acc.id}
                    onClick={() => setSelectedSubId(acc.id)}
                    className={`p-3 rounded-2xl flex justify-between items-center border cursor-pointer transition-all ${selectedSubId === acc.id
                      ? "bg-gray text-black border-black shadow-md"
                      : "bg-white text-slate-800 border-slate-50 shadow-sm hover:border-slate-200"
                      }`}
                  >
                    <div>
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Bank Account</p>
                      <p className="font-bold text-slate-800 text-xs">{acc.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-bold text-slate-400 uppercase">Balance</p>
                      <p className="font-bold  text-xs">₹{acc.balance?.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {filteredSubAccounts?.length === 0 && (
                  <p className="text-[10px] text-center text-slate-400">no sub-account</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-100 shadow-sm">
            <h3 className="font-bold text-xs text-slate-800 mb-4">✨ Account Performance</h3>
            {/* <div className="text-xl font-black italic mb-6">₹{performance.net_balance.toLocaleString() || "0"}</div> */}
            <div className="text-xl font-bold  mb-6">
              ₹{performance?.net_balance !== undefined ? performance.net_balance.toLocaleString() : "0"}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-[10px]  text-slate-500 uppercase">Deposit</p>
                <p className="text-[12px] font-bold">₹{performance?.total_deposit}</p>
                <div className="flex flex-col gap-1">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`h-1 rounded-full ${i >= (6 - Math.round(dHeight / 16)) ? 'bg-black' : 'bg-slate-100'}`} />
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px]  text-slate-500 uppercase">Withdraw</p>
                <p className="text-[12px] font-bold">₹{performance?.total_withdraw}</p>
                <div className="flex flex-col gap-1">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`h-1 rounded-full ${i >= (6 - Math.round(wHeight / 16)) ? 'bg-slate-400' : 'bg-slate-100'}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 2 */}
        <div className="col-span-7 p-6 space-y-6">
          {/* Transaction Header */}
          {selectedSubId && (
            <div className="bg-white p-6 rounded-[2.5rem] border border-100 shadow-sm mb-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bank Account</p>
                  <h2 className="text-xl font-bold text-400">
                    {subAccounts?.find(acc => acc.id === selectedSubId)?.name || "Select Account"}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Balance</p>
                  <p className="text-xl font-bold text-400">
                    ₹{subAccounts?.find(acc => acc.id === selectedSubId)?.balance?.toLocaleString('en-IN') || "0.00"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex gap-6">
                  {/* Deposit Info */}
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-xl text-green-600">
                      <ArrowDownLeft size={18} />
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-slate-800">
                        ₹{transactions.filter(t => t.type === 2).reduce((s, t) => s + t.amount, 0).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">Deposit</p>
                    </div>
                  </div>

                  {/* Withdraw Info */}
                  <div className="flex items-center gap-3">
                    <div className="bg-red-100 p-2 rounded-xl text-red-600">
                      <ArrowUpRight size={18} />
                    </div>
                    <div>
                      <p className="text-[12px] font-bold text-slate-800">
                        ₹{transactions.filter(t => t.type === 1).reduce((s, t) => s + t.amount, 0).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">Withdraw</p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => setIsTransactionOpen(true)}
                  className="bg-black text-white rounded-xl h-10 px-5 text-[11px] font-bold flex gap-2"
                >
                  <Plus size={14} /> Add Transaction
                </Button>
              </div>
            </div>
          )}

          {/* History Table */}
          <div className="bg-white rounded-[2rem] border border-100 shadow-sm overflow-hidden">
            {loadingHistory ? (
              <p className="p-10 text-center">Loading history...</p>
            ) : transactions.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase">Date</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase">From</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase">To</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase">Amount</th>
                    <th className="p-4 text-[10px] font-bold text-slate-400 uppercase">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-slate-50 last:border-0">
                      <td className="p-4 text-xs">
                        <p className="font-bold">{new Date(tx.date).toLocaleDateString()}</p>
                      </td>
                      <td className="p-4 text-xs">
                        <p className="font-medium text-slate-600">
                          {tx.from_bank_name}
                        </p>
                      </td>
                      <td className="p-4 text-xs">
                        <p className="font-medium text-slate-600">
                          {tx.to_bank_name}
                        </p>
                      </td>
                      <td className={`p-4 text-xs font-bold ${tx.type === 1 ? 'text-red-500' : 'text-green-500'}`}>
                        {tx.type === 1 ? '-' : '+'}₹{tx.amount.toLocaleString()}
                      </td>
                      <td className="p-4 text-xs font-bold text-slate-800">
                        ₹{tx.balance.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-10 text-center text-slate-400 text-sm">
                No transactions found for this account.
              </div>
            )}
          </div>
          {/* Bank Account Overview Card */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-100 shadow-sm mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-slate-800">Bank Account Overview</h3>
              <select className="text-[10px] border border-slate-200 rounded-md px-2 py-1 bg-white outline-none">
                <option>Monthly</option>
                <option>Weekly</option>
              </select>
            </div>

            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-[12px] font-bold text-400">Total Accounts</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-black text-slate-900">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Bank Account Overview Card */}
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm text-slate-800">
                  Total Accounts
                </h3>
                <p className="text-[10px] text-slate-400 font-medium italic">Real-time data</p>
              </div>

              <div className="flex justify-between items-end mb-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {selectedSubId ? "Current Balance" : "Total Portfolio"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-slate-900">
                    ₹{selectedSubId
                      ? (subAccounts?.find(acc => acc.id === selectedSubId)?.balance?.toLocaleString('en-IN') || "0")
                      : grandTotal.toLocaleString('en-IN')
                    }
                  </p>
                </div>
              </div>

              <div className="h-48 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={finalChartData}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="100%" stopColor="#000000" stopOpacity={0.1} />
                        <stop offset="100%" stopColor="#000000" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Tooltip content={<CustomTooltip />} />
                    <XAxis dataKey="day" hide />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#000000"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorBalance)"
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <p className="text-center text-[12px] text-slate-400 mt-4">
                Balance Trend across the current month
              </p>
            </div>
          </div>
        </div>

        {/* COLUMN 3: Profile & Accounts */}
        <div className="col-span-2 p-5 bg-white border-l border-slate-100 min-h-screen flex flex-col">
          <div className="flex items-center gap-3 py-4 mb-6">
            <div className="h-12 w-12 bg-slate-100 rounded-full border border-slate-200 overflow-hidden shrink-0">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.first_name}`} alt="avatar" />
            </div>
            <div className="flex flex-col">
              <h2 className="font-bold text-slate-800 text-[13px] leading-tight">{user?.first_name} {user?.last_name}</h2>
              <p className="text-[10px] text-slate-400 font-medium">{user?.last_seen}</p>
            </div>
          </div>

          <Button
            className="w-full bg-black text-white hover:bg-slate-800 rounded-xl h-9 text-[11px] font-bold mb-8 gap-2"
            onClick={() => setIsAssignDialogOpen(true)}
          >
            <Plus size={14} /> Assign Account
          </Button>

          <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
            <DialogContent className="sm:max-w-[400px] rounded-3xl bg-white p-8">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-center">Assign Account</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleAssignSubmit} className="space-y-6 pt-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Account Type</label>
                  <select
                    name="ac_id"
                    required
                    className="w-full h-12 rounded-xl border border-slate-100 bg-slate-50 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
                  >
                    <option value="">Select account type</option>
                    {Array.isArray(accountMasters) && accountMasters.length > 0 ? (
                      accountMasters.map((master) => (
                        <option key={master.id} value={master.id}>
                          {master.name}
                        </option>
                      ))
                    ) : (
                      <option disabled>No accounts found</option>
                    )}
                  </select>
                </div>

                <Button type="submit" className="w-full bg-black text-white h-12 rounded-xl font-bold hover:bg-slate-800 transition-all">
                  Assign Account
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <div className="flex-1 space-y-3">
            <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight px-1">Accounts</h4>
            <div className="space-y-3">

              {accountTypes?.length > 0 ? (
                accountTypes.map((type) => {
                  const style = ACCOUNT_TYPE_STYLES[type.name] || ACCOUNT_TYPE_STYLES["Bank Account"];
                  const isActive = Number(selectedAccountId) === Number(type.id)
                  const totalBalance = subAccounts
                    .filter(sub => Number(sub.ac_id) === Number(type.id))
                    .reduce((sum, sub) => sum + (Number(sub.balance) || 0), 0);


                  return (
                    <div
                      key={type.id}
                      onClick={() => {
                        console.log("Selected Id:", type.id);
                        setSelectedAccountId(type.id)
                      }}

                      className={`p-4 ${style.bg} border ${style.border} rounded-[1.2rem] flex flex-col gap-2`}>
                      <span className="text-[10px] font-bold text-slate-600 uppercase">{type.name}</span>
                      <div className="flex items-baseline gap-1">
                        <span className={`text-base font-black ${style.text}`}>₹</span>
                        <span className={`text-lg font-black tracking-tight ${style.text}`}>
                          {totalBalance.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-xs text-slate-400">No accounts assigned</p>
              )}
            </div>
          </div>

          <div className="bg-slate-200 p-4 rounded-[2rem] border border-100 shadow-sm mt-6">
            <div className="bg-slate-200 p-4 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Balance</p>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-black text-slate-900">₹</span>
                <span className="text-xl font-bold text-slate-800 tracking-tight">
                  {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* MODALS */}
        <AddSubAccountDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          userId={userId}
          selectedAccountId={selectedAccountId}
          onRefresh={refresh}
        />

    
        <AddTransactionModal
          isOpen={isTransactionOpen}
          onClose={() => setIsTransactionOpen(false)}
          onRefresh={() => {
            refresh(); 
          }}
          selectedUserId={userId}
          selectedUserName={`${user?.first_name} ${user?.last_name}`}
          initialSubAccountId={selectedSubId} 
        />

      </div>
    </div>
  );
}