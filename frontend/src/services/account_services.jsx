const API = import.meta.env.VITE_API_URL;
import axios from "axios";

const API_BASE_URL = `${API}/account`;

const API_URL = `${API}/sub-accounts/sub-accounts`;

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : null;
};

export const accountService = {
  getAll: async () => {
    const header = getAuthHeader();
    const res = await axios.get(`${API_BASE_URL}/get-all-/`, header);
    return res.data.data;
  },

  create: async (payload) => {
    const header = getAuthHeader();
    const res=await axios.post(`${API_BASE_URL}/create-account`, payload, header);
    return res.data;
  },

  update: async (id, payload) => {
    const header = getAuthHeader();
    return await axios.put(`${API_BASE_URL}/update/${id}`, payload, header);
  },

  delete: async (id) => {
    const header = getAuthHeader();
    return await axios.delete(`${API_BASE_URL}/delete-account/${id}`, header);
  },

  getUserAccountTypes: async (userId) => {
    const response = await fetch(`${API_BASE_URL}/get-Userbyid/${userId}`);
    return await response.json();
  },
  
  //subaccount
  getByUserId: async (userId) => {
    const response = await axios.get(`${API_URL}/user/${userId}`);
    return response.data; 
  },

  createSubAcc: async (payload) => {
    const response = await axios.post(`${API_URL}/User_subAccount/`, payload);
    return response.data;
  },

  getPerformanceSummary: async (userId) => {
    const response = await axios.get(`${API_URL}/performance-summary/${userId}`);
    return response.data;
  }
  

  
};