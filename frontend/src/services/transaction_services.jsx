import axios from "axios";

const API = axios.create({ baseURL: "http://127.0.0.1:8001/transaction" });


API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const transactionService = {

  getHistory: async (accountId,params) => {
  const res = await API.get(`/history/${accountId}`, {
    params:params
  });
  return res.data; 
},

  getSubHistory: async (subId, params) => {
      const res = await API.get(`/sub-history/${subId}`, {
        params: params 
      });
      return res.data;
  },
  
  transfer: (data) => {
    const payload = {
      from_account_id: parseInt(data.from_account_id),
      from_sub_id: data.from_sub_id ? parseInt(data.from_sub_id) : null,
      to_account_id: parseInt(data.to_account_id),
      to_sub_id: data.to_sub_id ? parseInt(data.to_sub_id) : null,
      amount: parseFloat(data.amount),
      details: data.details
    };
    return API.post("/transfer", payload);
  },

 deposit: (data) => {
    const formData = new FormData();
    formData.append("id", data.id);
    formData.append("amount", data.amount);
    formData.append("details", data.details);

    if (data.sub_id) {
      formData.append("sub_id", data.sub_id);
    }

    return API.post("/deposit", formData);
 },

withdraw: (data) => {
  const formData = new FormData();
  formData.append("id", data.id); 
  formData.append("amount", data.amount);
  formData.append("details", data.details || "Withdrawal");

  if (data.sub_id) {
    formData.append("sub_id", data.sub_id);
  }

  return API.post("/withdraw", formData);
},
  
getRecent: async (limit = 5) => {
  const res = await API.get(`/recent?limit=${limit}`);
    return res.data; 
},

getAnalytics: (period = "weekly") => API.get(`/analytics?period=${period}`),
};


export const downloadTransactionReport = async (transactionId) => {
  try {
    const response = await API.get(`/download-report/${transactionId}`, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Report_${transactionId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url); 
  } catch (error) {
    console.error("PDF Download failed", error);
    alert("Report download failed. Please try again.");
  }
};

