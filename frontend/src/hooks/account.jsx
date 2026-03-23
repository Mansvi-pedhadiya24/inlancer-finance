import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { accountService } from "@/services/account_services";

export const useAccounts = (userId = null) => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [accountTypes, setAccountTypes] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await accountService.getAll();
      setAccounts(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  
  const fetchTypes = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const result = await accountService.getUserAccountTypes(userId);
      if (result.status) {
        setAccountTypes(result.data);
      } else {
        setError("Failed to fetch account types");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchAccounts();
    if (userId) fetchTypes();
  }, [fetchAccounts, fetchTypes, userId]);

  // --- CRUD Operations ---
  const addAccount = async (payload) => {
    try {
      await accountService.create(payload);
      await fetchAccounts();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.detail || "Failed to add" };
    }
  };

  const updateAccount = async (id, payload) => {
    try {
      await accountService.update(id, payload);
      await fetchAccounts();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.detail || "Failed to update" };
    }
  };

  const removeAccount = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await accountService.delete(id);
      fetchAccounts();
    } catch (err) { console.error(err); }
  };

  const filteredAccounts = accounts.filter((acc) =>
    acc.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  


  return {
    accounts: filteredAccounts,
    accountTypes, 
    loading,
    error,
    searchTerm,
    setSearchTerm,
    refresh: fetchAccounts,
    refreshTypes: fetchTypes,
    removeAccount,
    addAccount,
    updateAccount
  };
};