import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { accountService } from "@/services/account_services";

export function AddSubAccountDialog({ isOpen, onClose, userId, selectedAccountId ,onRefresh }) {
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
   
    const payload = {
      user_id: parseInt(userId),
      ac_id:parseInt(selectedAccountId),
      name: formData.get("name"),
      balance: parseFloat(formData.get("balance") || 0),
    };

    console.log("Sending Payload :",payload)

    try {
      const res = await accountService.createSubAcc(payload);
      if (res) {
        onRefresh(); 
        onClose();  
      }
    } catch (err) {
      alert("detailed error: ",err.response?.data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl bg-white p-8">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold uppercase tracking-tight text-slate-800">
            Add New Sub Account
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 pt-6">
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase ml-1">
              Account Name (e.g. SBI, HDFC)
            </label>
            <Input 
              name="name" 
              placeholder="Enter bank name" 
              required 
              className="rounded-xl border-slate-200 h-12 focus:ring-black" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase ml-1">
              Initial Balance (₹)
            </label>
            <Input 
              name="balance" 
              type="number" 
              defaultValue="0" 
              className="rounded-xl border-slate-200 h-12 focus:ring-black" 
            />
          </div>

          <Button 
            type="submit" 
            className="w-full bg-black text-white h-14 rounded-2xl font-bold text-base hover:bg-slate-800 transition-all shadow-lg"
          >
            Create Account
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}