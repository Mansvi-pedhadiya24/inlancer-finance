import { useState, useEffect } from "react";
import { userAccountService } from "@/services/user_account_services";

export const useUserAccounts = (userId) => {
  const [accountMasters, setAccountMasters] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const result = await userAccountService.getAllAccountMasters();

        const finalData = Array.isArray(result) ? result : (result.data || []);
        setAccountMasters(finalData);
      }
       catch (e) {
         console.error(e);
        console.error("Fetch Error:", e); 
        setAccountMasters([]);
     }
    };
    fetchMasters();
  }, []);

  const assignNewAccount = async (payload) => {
    try {
      const result = await userAccountService.assignAccount(payload);
      return { success: true, data: result };
    } catch (error) {
      console.error("Backend Error:", error.response?.data);
      return { success: false, error };
    }
  };

  return { accountMasters, assignNewAccount, loading };
};