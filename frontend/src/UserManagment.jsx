import React, { useState } from "react";
import { Plus, Search, MoreHorizontal, Upload, EyeOff, Edit2, User } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { UserManagement } from "@/hooks/userManagement";
import { AddTransactionModal } from "./addTransaction";
import { useAccounts } from "./hooks/account";
import { UserDetailView } from "./userDetails";
import TransactionPage from "./UserTransaction";

export default function UserManagementPage() {
  const {
    filteredUsers, searchTerm, setSearchTerm, loading,
    isDialogOpen, setIsDialogOpen, selectedUser, setSelectedUser,
    handleSubmit, handleDelete,
    isEditOpen, setIsEditOpen,
    viewUser, setViewUser,handleUserClick
  } = UserManagement();
  const {accounts} = useAccounts();
  const {transactions} = TransactionPage(viewUser?.id);

  if (viewUser) {
    return (
      <div>
        <UserDetailView
          user={viewUser}
          onBack={() => setViewUser(null)}
          accounts={Array.isArray(accounts) ? accounts : []}
          transactions={transactions}
        />
      </div>
    );
  }
  return (
    <div className="w-full bg-white min-h-screen font-sans">
      {/* --- HEADER --- */}
      <div className="px-8 py-6 flex items-center justify-between border-b border-gray-100">
        <h1 className="text-xl font-semibold text-gray-900 tracking-tight">User Management</h1>
        <div className="flex items-center gap-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search users..."
              className="pl-10 bg-[#F9FAFB] border-gray-200 rounded-lg h-10 focus-visible:ring-1 focus-visible:ring-gray-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            onClick={() => { setSelectedUser(null); setIsDialogOpen(true); }}
            className="bg-[#1A1A1A] hover:bg-black text-white rounded-lg px-5 h-10 flex items-center gap-2"
          >
            <Plus size={18} />
            <span>Add User</span>
          </Button>
        </div>
      </div>

      {/* --- TABLE --- */}
      <div className="px-8 py-6">
        <div className="rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-[#FBFBFC]">
              <TableRow className="border-b border-gray-200">
                <TableHead className="w-12 px-6"><Checkbox className="border-gray-300" /></TableHead>
                <TableHead className="text-gray-500 font-medium py-4">Name</TableHead>
                <TableHead className="text-gray-500 font-medium">Email</TableHead>
                <TableHead className="text-gray-500 font-medium">Phone number</TableHead>
                <TableHead className="text-gray-500 font-medium">Status</TableHead>
                <TableHead className="text-right text-gray-500 font-medium px-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-10 text-gray-400">Loading...</TableCell></TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-gray-50/50 border-b border-gray-200 last:border-0" onClick={() => handleUserClick(user)} style={{ cursor: "pointer" }}>
                    <TableCell className="px-6 py-4"><Checkbox className="border-gray-200" /></TableCell>
                    <TableCell className="font-gray-800">{user.first_name} {user.last_name}</TableCell>
                    <TableCell className="text-gray-800">{user.email}</TableCell>
                    <TableCell className="text-gray-800 font-mono text-sm">{user.phone_code} {user.contact}</TableCell>
                    <TableCell>
                      <Badge className={`rounded-md px-2.5 py-0.5 font-semibold border-none text-[10px] uppercase tracking-wider ${(user.status === 0 || user.status === "active")
                        ? "bg-green-50 text-green-600"
                        : "bg-red-50 text-red-600"
                        }`}>
                        {(user.status === 0 || user.status === "active") ? "Active" : "Inactive"}
                      </Badge>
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
                            className="cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                            onClick={() => {
                              setSelectedUser(user);
                              setIsEditOpen(true); 
                            }}
                          >
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer hover:bg-red-50 text-red-600 flex items-center gap-2"
                            onClick={() => handleDelete(user.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
{/* Add user */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[460px] w-[95%] p-0 rounded-2xl bg-white border-none shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="overflow-y-auto scrollbar-hide flex-1">
            <div className="p-8 pb-10">
              <DialogTitle className="text-xl font-bold mb-8">Add User</DialogTitle>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold">First Name</Label>
                  <Input name="first_name" placeholder="Enter first name.." className="h-12 border-gray-200 rounded-xl" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold">Last Name</Label>
                  <Input name="last_name" placeholder="Enter last name.." className="h-12 border-gray-200 rounded-xl" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold">Email</Label>
                  <Input name="email" type="email" placeholder="Enter email.." className="h-12 border-gray-200 rounded-xl" required />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold">Phone number</Label>
                  <div className="flex border border-gray-200 rounded-xl overflow-hidden">
                    <select className="bg-white border-r px-3 text-sm outline-none"><option>IN</option></select>
                    <Input name="contact" placeholder="Enter Phone number" className="h-12 border-none flex-1" required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold">Password</Label>
                  <div className="relative">
                    <Input name="password" type="password" placeholder="Enter password.." className="h-12 border-gray-200 rounded-xl" required />
                    <EyeOff size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold">Profile</Label>
                  <label htmlFor="add_upload" className="block cursor-pointer">
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl py-10 flex flex-col items-center justify-center gap-2 bg-[#F9FAFB]">
                      <Upload size={20} className="text-gray-400" />
                      <span className="text-[13px] font-medium">Upload Profile Picture</span>
                    </div>
                    <input type="file" id="add_upload" name="profile_image" className="hidden" />
                  </label>
                </div>
                <Button type="submit" className="w-full h-12 bg-[#1A1A1A] text-white rounded-xl font-bold mt-2">Add User</Button>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* --- EDIT USER DIALOG */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px] w-[95%] p-0 rounded-2xl bg-white border-none shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <div className="overflow-y-auto scrollbar-hide flex-1">
            <div className="p-8 pb-10">
              <DialogTitle className="text-xl font-bold mb-8">Edit User</DialogTitle>
            
            <form onSubmit={async (e) => { await handleSubmit(e); setIsEditOpen(false); }} className="space-y-5">
              <div className="flex flex-row gap-8 items-start">
    
    {/* LEFT SIDE: Profile Image Section */}
    <div className="flex flex-col items-center gap-3 min-w-[120px]">
      <div className="relative group">
        <div className="w-28 h-28 rounded-full bg-gray-100 border-4 border-gray-50 flex items-center justify-center overflow-hidden shadow-sm">
          {selectedUser?.profile_image ? (
            <img src={selectedUser.profile_image} alt="profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
               <Plus size={40} strokeWidth={1} />
            </div>
          )}
        </div>
        <label htmlFor="edit_upload" className="mt-3 flex items-center justify-center gap-1 cursor-pointer text-gray-600 hover:text-black transition-colors">
          <Edit2 size={14} />
          <span className="text-xs font-bold border-b border-gray-400">Edit</span>
          <input type="file" id="edit_upload" name="profile_image" className="hidden" accept="image/*" />
        </label>
      </div>
    </div>

    {/* RIGHT SIDE: All Input Fields */}
    <div className="flex-1 space-y-4">
      <div className="space-y-1">
        <Label className="text-[13px] font-bold text-gray-700">First Name</Label>
        <Input 
          name="first_name" 
          defaultValue={selectedUser?.first_name || ""}
          className="h-11 border-gray-200 rounded-xl focus:ring-1 focus:ring-gray-300" 
          required
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[13px] font-bold text-gray-700">Last Name</Label>
        <Input 
          name="last_name" 
          defaultValue={selectedUser?.last_name || ""} 
          className="h-11 border-gray-200 rounded-xl focus:ring-1 focus:ring-gray-300" 
          required
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[13px] font-bold text-gray-700">Email</Label>
        <Input 
          name="email" 
          type="email"
          defaultValue={selectedUser?.email} 
          className="h-11 border-gray-200 rounded-xl bg-gray-50/30" 
          required
        />
      </div>

      <div className="space-y-1">
        <Label className="text-[13px] font-bold text-gray-700">Phone number</Label>
        <Input 
          name="contact" 
          defaultValue={selectedUser?.contact} 
          className="h-11 border-gray-200 rounded-xl" 
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[13px] font-bold text-gray-700">Password</Label>
        <div className="relative">
          <Input 
            name="password" 
            type="password" 
            placeholder="••••••••" 
            className="h-11 border-gray-200 rounded-xl pr-10" 
          />
          <EyeOff size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>
    </div>
  </div>
  <Button type="submit" className="w-full h-11 bg-[#1A1A1A] hover:bg-black text-white rounded-xl font-bold mt-4 shadow-lg">
        Save Changes
      </Button>
</form>
    </div>
    </div>
  </DialogContent>
</Dialog>
    </div>
  );
}