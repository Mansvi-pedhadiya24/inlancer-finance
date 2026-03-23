import { useState, useEffect, useCallback } from "react";
import { accountService } from "@/services/account_services";

export const useSubAccounts = (userId) => {
  const [subAccounts, setSubAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSubAccounts = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const res = await accountService.getByUserId(userId);
      
      setSubAccounts(res.data || []); 
    } catch (err) {
      console.error("Error fetching sub-accounts:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSubAccounts();
  }, [fetchSubAccounts]);

  return { subAccounts, loading, refresh: fetchSubAccounts };
};