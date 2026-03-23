import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '@/services/dashboard_services';
import { transactionService } from '@/services/transaction_services';

// 1. Dashboard Stats Hook
export const useDashboard = () => {
  const [data, setData] = useState({
    stats: { total_deposit: 0, total_withdraw: 0, net_balance: 0 },
    subAccounts: [],
    bankGroups:[],
    loading: true,
  });

  const fetchDashboardData = async () => {
    try {
      const [perfRes, bankRes] = await Promise.all([
        dashboardService.getGlobalPerformance(),
        dashboardService.getBankGrouping()
      ]);

      setData({
        stats: perfRes.stats || perfRes, 
        subAccounts: perfRes.sub_accounts || [],
        bankGroups:bankRes.status? bankRes.data:[],
        loading: false
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      setData(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return { ...data, refresh: fetchDashboardData };
};

// 2. Recent Transactions Hook
export const useRecentTransactions = (limit = 5) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecent = useCallback(async () => {
    try {
      setLoading(true);
      const response = await transactionService.getRecent(limit);
      if (response.status) {
        setTransactions(response.data || []);
      }
    } catch (error) {
      console.error("Recent Transactions error:", error);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  return { transactions, loading, refresh: fetchRecent };
};

export const useCashFlow = () => {
  const [cashData, setCashData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const res = await dashboardService.getCashFlow();
      if (res.status) setCashData(res.data);
      setLoading(false);
    };
    fetch();
  }, []);

  return { cashData, loading };
};

export const useAccountWiseReport = () => {
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReport = async () => {
        try {
            const res = await dashboardService.getAccountWiseReport();
            if (res.status) {
                setReportData(res.data);
            }
        } catch (error) {
            console.error("Error fetching account report:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, []);

    return { reportData, loading, refreshReport: fetchReport };
};

export const useAllTransactions = (limit = 50) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAll = async () => {
        try {
            setLoading(true);
            const data = await transactionService.getRecent(limit);
            setTransactions(data || []);
        } catch (error) {
            console.error("Error fetching all transactions:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, [limit]);

    return { transactions, loading, refresh: fetchAll };
};

export const useUserWiseReport = () => {
    const [userReport, setUserReport] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null); 

    const fetchUserReport = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            const res = await dashboardService.getUserWiseReport();
            
            if (res && res.status) {
                setUserReport(res.data || []);
            } else {
                setUserReport(res || []);
            }
        } catch (err) {
            console.error("UserWiseReport error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUserReport();
    }, [fetchUserReport]);

    return { userReport, loading, error, refresh: fetchUserReport };
};