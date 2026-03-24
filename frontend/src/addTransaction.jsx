import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAddTransaction } from "@/hooks/addTransaction";

export function AddTransactionModal({ isOpen, onClose, onRefresh }) {
  
  const { formData, updateField, handleSave, loading, subAccounts , senderBanks,receiverBanks} = useAddTransaction(onRefresh, onClose);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white p-6 rounded-xl border-none shadow-2xl">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="text-xl font-bold text-slate-800">Add New Transaction</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Transaction Type</label>
              <Select value={formData.type} onValueChange={(v) => updateField("type", v)}>
                <SelectTrigger className="bg-slate-50">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="withdraw">Withdraw</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Amount (₹)</label>
              <Input 
                type="number" 
                value={formData.amount}
                placeholder="0.00" 
                onChange={(e) => updateField("amount", e.target.value)} 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600">Description</label>
            <Input 
              value={formData.details}
              placeholder="e.g. Office rent, Dinner" 
              onChange={(e) => updateField("details", e.target.value)} 
            />
          </div>

          {/* From Account & Sub Account Section */}
          {(formData.type === "withdraw" || formData.type === "transfer") && (
            <div className="bg-red-50/50 p-4 rounded-lg border border-red-100 space-y-3">
              <h3 className="font-bold text-red-700 text-sm">Debit From</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input 
                  value={formData.from_id}
                  placeholder="User Account ID" 
                  onChange={(e) => updateField("from_id", e.target.value)} 
                />
                <Select value={formData.from_sub_id} onValueChange={(v) => updateField("from_sub_id", v)}>
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="Select Bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* {subAccounts.map((sub) => (
                      <SelectItem key={sub.id} value={sub.id.toString()}>{sub.name}</SelectItem>
                    ))} */}
                    {senderBanks.length > 0 ? (
                     senderBanks.map((bank) => (
                      <SelectItem key={bank.id} value={bank.id.toString()}>{bank.name}</SelectItem>
                    ))
                  ):(
                    <SelectItem value="no-banks" disabled >No Banks Found</SelectItem>
                  )}
                      
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* To Account & Sub Account Section */}
          {(formData.type === "deposit" || formData.type === "transfer") && (
            <div className="bg-green-50/50 p-4 rounded-lg border border-green-100 space-y-3">
              <h3 className="font-bold text-green-700 text-sm">Credit To</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input 
                  value={formData.to_id}
                  placeholder="Receiver Account ID" 
                  onChange={(e) => updateField("to_id", e.target.value)} 
                />
                <Select value={formData.to_sub_id} onValueChange={(v) => updateField("to_sub_id", v)}>
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="Select Bank" />
                  </SelectTrigger>
                  <SelectContent>
                    {receiverBanks.length > 0 ? (
                      receiverBanks.map((sub) => (
                        <SelectItem key={sub.id} value={sub.id.toString()}>
                          {sub.name}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-receiver-banks" disabled>No Accounts Found</SelectItem>
                    )}
                  </SelectContent>

                </Select>
              </div>
            </div>
          )}

          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="w-full bg-[#0f172a] text-white py-6 text-lg hover:bg-slate-800"
          >
            {loading ? "Processing..." : "Confirm Transaction"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}