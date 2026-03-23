import { useState, useEffect, useCallback } from "react";
import { transactionService,downloadTransactionReport } from "@/services/transaction_services";

export const useTransaction = (accountId, page = 1, limit = 5, filters = {}) => {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0); 
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    if (!accountId) return;
    try {
      setLoading(true);
      
      const params = {
        page,
        limit,
        ...filters
      };

      const response = await transactionService.getHistory(accountId, params);
      
      setTransactions(response.transactions || response.data || []);
      setTotal(response.total || 0);
    } catch (error) {
      console.error("Failed to fetch transactions", error);
    } finally {
      setLoading(false);
    }
  }, [accountId, page, limit, JSON.stringify(filters)]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { transactions, total, loading, refresh: fetchHistory };
};