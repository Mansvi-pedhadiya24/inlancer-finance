import React, { useState } from "react";
import { Plus, Edit, Trash, Search, Loader2, ListFilter, MoreHorizontal } from "lucide-react";
import { useAccounts } from "@/hooks/account";
import { accountService } from "@/services/account_services";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {DropdownMenu,DropdownMenuContent, DropdownMenuItem,DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";

export default function Account() {
  const { 
    accounts, loading, searchTerm, setSearchTerm, 
    removeAccount, addAccount, updateAccount 
  } = useAccounts();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  // Form submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get("name"),
      description: formData.get("description"),
      status: 1 // default active
    };

    let result;
    if (selectedAccount) {
      result = await updateAccount(selectedAccount.id, payload);
    } else {
      result = await addAccount(payload);
    }

    if (result.success) {
      setIsDialogOpen(false);
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto bg-white min-h-screen">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-xl font-bold text-gray-900">Account Type</h1>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-gray-500">
            <ListFilter size={20} />
          </Button>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Search" 
              className="pl-10 w-64 bg-gray-50 border-gray-200 rounded-lg h-10" 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          <Button 
            className="bg-black text-white hover:bg-gray-800 rounded-lg h-10 px-4"
            onClick={() => { setSelectedAccount(null); setIsDialogOpen(true); }}
          >
            <Plus className="mr-2 h-4 w-4" />Add Account Type
          </Button>
        </div>
      </div>

      {/* Table Section */}
      <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow className="border-b border-gray-100">
             <TableHead className="w-12 px-6"><Checkbox className="border-gray-300" /></TableHead>
              <TableHead className="text-[13px] font-semibold text-gray-700">Account type name</TableHead>
              <TableHead className="text-[13px] font-semibold text-gray-700">Description</TableHead>
              <TableHead className="text-right text-[13px] font-semibold text-gray-500">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-20">
                  <Loader2 className="animate-spin inline-block text-gray-400" />
                </TableCell>
              </TableRow>
            ) : accounts.map((acc) => (
              <TableRow key={acc.id} className="group hover:bg-gray-50/50 border-b border-gray-50 transition-colors">
               <TableHead className="w-12 px-6"><Checkbox className="border-gray-300" /></TableHead>
                <TableCell className="font-medium text-gray-900">{acc.name}</TableCell>
                <TableCell className="text-gray-500 text-sm max-w-md truncate">
                  {acc.description || "Lorem ipsum dolor sit amet, consectetur adipiscing elit."}
                </TableCell>
                <TableCell className="text-right px-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-gray-400 hover:text-black">
                        <MoreHorizontal size={20} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-32 bg-white shadow-md border rounded-lg">
                      <DropdownMenuItem
                        className="cursor-pointer flex items-center gap-2 hover:bg-gray-50"
                        onClick={() => {
                          setSelectedAccount(acc);
                          setIsDialogOpen(true); 
                        }}
                      >
                        <Edit size={14} /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="cursor-pointer text-red-600 flex items-center gap-2 hover:bg-red-50"
                        onClick={() => removeAccount(acc.id)}
                      >
                        <Trash size={14} /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {selectedAccount ? "Edit Account Type" : "Add Account Type"}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Account Name</label>
              <Input 
                name="name" 
                placeholder="Enter account name" 
                defaultValue={selectedAccount?.name} 
                required 
                className="rounded-lg border-gray-200" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Description</label>
              <Textarea 
                name="description" 
                placeholder="Type here..." 
                defaultValue={selectedAccount?.description} 
                className="rounded-lg border-gray-200 min-h-[100px]" 
              />
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full bg-black text-white hover:bg-gray-800 h-11 rounded-lg">
                {selectedAccount ? "Update" : "Add"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}