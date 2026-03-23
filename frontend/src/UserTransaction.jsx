import React, { useState } from "react";
import { Search, Plus, MoreHorizontal, Filter } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useTransaction } from "@/hooks/transaction";
import { AddTransactionModal } from "./addTransaction";
import { FilterTransactionModal } from "./filterTransaction";
import { downloadTransactionReport } from "@/services/transaction_services";

// Shadcn Components
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"; 

export default function TransactionPage() {
  const [searchParams] = useSearchParams();
  const accountId = searchParams.get("accountId") || 1;

  const [currentPage, setCurrentPage] = useState(1);
  const limit = 5;
  const [isModalOpen, setIsModalOpen] = useState(false);

  //filter
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    user_id: "",
    type: "",
    sub_id: "",
    start_date: "",
    end_date: ""
  });

  const { transactions, loading, refresh, total } = useTransaction(accountId, currentPage, limit, filters);

  const totalPages = Math.ceil((total || 0) / limit);

  const handleApplyFilter = (newFilters) => {
    setFilters(newFilters);
    setIsFilterOpen(false);
    setCurrentPage(1);
  };


  return (
    <div className="p-6 bg-slate-50 min-h-screen font-sans">
      {/* Header Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Transactions</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="icon" onClick={() => setIsFilterOpen(true)}>
            <Filter size={18} />
          </Button>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Search..." className="pl-10 w-64 bg-slate-50 border-slate-200" />
          </div>

          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#0f172a] text-white hover:bg-slate-800 gap-2"
          >
            <Plus size={18} /> Add Transaction
          </Button>
        </div>
      </div>

      <FilterTransactionModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApplyFilter={handleApplyFilter}
        currentFilters={filters}
      />

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRefresh={refresh}
      />

      {/* Main Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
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
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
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
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40"> 
                      <DropdownMenuItem className="cursor-pointer">
                        View Details
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => downloadTransactionReport(t.id)}
                      >
                        Download Report
                      </DropdownMenuItem>

                      <DropdownMenuItem className="text-red-600 cursor-pointer">
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination Footer - FIXED LOGIC */}
        <div className="p-4 bg-slate-50/30 flex justify-between items-center text-sm text-slate-500">
          <span>
            Showing {(currentPage - 1) * limit + 1} to {Math.min(currentPage * limit, total || 0)} of {total || 0} entries
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </Button>

            <Button variant="secondary" size="sm" className="bg-[#0f172a] text-white">
              {currentPage}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => prev + 1)}
              disabled={currentPage >= totalPages || loading}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}