import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function FilterTransactionModal({ isOpen, onClose, onApplyFilter }) {
    const [filters, setFilters] = React.useState({
        user_id:"",
        type:"",
        sub_id:"",
        start_date:"",
        end_date:""
    });
    const handleSave=()=>{
        onApplyFilter(filters);
    }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-2xl">
        <DialogHeader className="p-4 border-b flex flex-row items-center justify-between">
          <DialogTitle className="text-lg font-semibold">Filter</DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {/* User Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">User</label>
              <Select>
                <SelectTrigger className="bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All Users..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Type Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Type</label>
              <Select>
                <SelectTrigger className="bg-slate-50 border-slate-200">
                  <SelectValue placeholder="All..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="withdraw">Withdraw</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Account Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Account</label>
            <Select>
              <SelectTrigger className="bg-slate-50 border-slate-200">
                <SelectValue placeholder="SBI Bank Account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sbi">SBI Bank Account</SelectItem>
                <SelectItem value="hdfc">HDFC Bank Account</SelectItem>
                <SelectItem value="icici">BOB Bank Account</SelectItem>
                <SelectItem value="axis">Axis Bank Account</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date From</label>
              <Input type="date" className="bg-slate-50 border-slate-200" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date To</label>
              <Input type="date" className="bg-slate-50 border-slate-200" />
            </div>
          </div>

          {/* Save Button */}
          <Button 
            className="w-full bg-[#0f172a] text-white hover:bg-slate-800 py-6 text-lg rounded-xl"
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}