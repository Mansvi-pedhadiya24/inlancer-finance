import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Plus, Edit, Trash, Search, Loader2, ArrowLeft } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";

const API = import.meta.env.VITE_API_URL;
const API_BASE_URL = `${API}/User_Account`;

export default function UserAccount() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL 
  const userIdFilter = searchParams.get("user_id") || searchParams.get("userId");

  const [accounts, setAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return {};
    }
    return { headers: { Authorization: `Bearer ${token}` } };
  }, [navigate]);

  const fetchAccounts = useCallback(async () => {
    const config = getAuthHeader();
    if (!config.headers) return;

    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/get-all/`, config);
      setAccounts(res.data.data || []);
    } catch (err) {
      console.error("Fetch error", err);
      if (err.response?.status === 401) navigate("/login");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader, navigate]);

  useEffect(() => { fetchAccounts(); }, [fetchAccounts]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const config = getAuthHeader();
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    payload.status = parseInt(payload.status);
  

    try {
      if (selectedAccount) {
        await axios.put(`${API_BASE_URL}/update-user/${selectedAccount.id}`, payload, config);
      } else {
        await axios.post(`${API_BASE_URL}/create-User-account`, payload, config);
      }
      setIsDialogOpen(false);
      fetchAccounts();
    } catch (err) {
      alert(err.response?.data?.detail || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    const config = getAuthHeader();
    try {
      await axios.delete(`${API_BASE_URL}/delete-account/${id}`, config);
      fetchAccounts();
    } catch (err) {
      alert("Delete failed");
    }
  };

  const filteredData = accounts.filter(acc => {
    const matchesSearch =
      acc.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.ac_no?.toString().includes(searchTerm);

    if (userIdFilter) {
      return acc.user_id?.toString() === userIdFilter.toString() && matchesSearch;
    }
    return matchesSearch;
  });

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {userIdFilter ? `Accounts for User ID: ${userIdFilter}` : "User Account Management"}
          </h2>
          {userIdFilter && (
            <Button
              variant="link"
              className="p-0 h-6 text-blue-500 hover:text-blue-700"
              onClick={() => navigate("/UserAccount")}
            >
              Show All Accounts
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button onClick={() => { setSelectedAccount(null); setIsDialogOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> New Account
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by Name, Account No or ID..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead>AC ID</TableHead>
              <TableHead>Account No</TableHead>
              <TableHead>User Name</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-10"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>
            ) : filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                  {userIdFilter ? "No accounts found for this specific user." : "No accounts found."}
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((acc) => (
                <TableRow key={acc.id}>
                  <TableCell className="font-medium text-blue-600">{acc.ac_id}</TableCell>
                  <TableCell className="font-mono">{acc.ac_no}</TableCell>
                  <TableCell>{acc.user_name}</TableCell>
                  <TableCell>₹{acc.balance?.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={acc.status === 1 ? "success" : "destructive"}>
                      {acc.status === 1 ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => { setSelectedAccount(acc); setIsDialogOpen(true); }}>
                        <Edit className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(acc.id)}>
                        <Trash className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => navigate(`/UserTransaction?accountId=${acc.id}`)}>
                        <Eye className="h-4 w-4 mr-1" /> Transaction
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{selectedAccount ? "Update Account" : "Create New Account"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>User ID</Label>
                <Input name="user_id" type="number" defaultValue={selectedAccount?.user_id || userIdFilter || ""} required />
              </div>
              <div className="space-y-2">
                <Label>Account ID</Label>
                <Input name="ac_id" type="number" defaultValue={selectedAccount?.ac_id} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input name="user_name" defaultValue={selectedAccount?.user_name} required />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select name="status" className="w-full border rounded-md p-2 text-sm" defaultValue={selectedAccount?.status ?? 1}>
                <option value={1}>Active</option>
                <option value={0}>Inactive</option>
              </select>
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full">{selectedAccount ? "Save Changes" : "Create Account"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}