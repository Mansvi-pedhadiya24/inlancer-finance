const API = import.meta.env.VITE_API_URL;
import axios from "axios";

const API_URL = `${API}/sub-accounts/sub-accounts`;

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const dashboardService = {
  getGlobalPerformance: async () => {
    const config = getAuthHeader();
    try {
      const response = await axios.get(`${API_URL}/all/performance-summary`, config);
      return response.data; 
    } catch (error) {
      console.error("Dashboard Service Error:", error);
      return { total_deposit: 0, total_withdraw: 0, net_balance: 0 };
    }
  },

  getBankGrouping: async () => {
    const config = getAuthHeader();
    try {
      const response = await axios.get(`${API_URL}/all/bank-grouping`, config);
      return response.data; 
    } catch (error) {
      console.error("Bank Grouping Service Error:", error);
      return { status: false, data: [] };
    }
  },

  getCashFlow: async () => {
    const config = getAuthHeader();
    const response = await axios.get(`${API_URL}/all/weeklySummery`, config);
    return response.data; 
},

getAccountWiseReport: async () => {
    const config = getAuthHeader();
    const response = await axios.get(`${API_URL}/all/account-wise-report`, config);
    return response.data; 
},

getUserWiseReport: async()=>{
  const config=getAuthHeader();
  const response = await axios.get(`${API_URL}/all/user-wise-report`,config);
  return response.data;
}
};