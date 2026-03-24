const API = import.meta.env.VITE_API_URL;
import axios from "axios";

const API_BASE_URL = `${API}`;

export const userAccountService = {
  getAllAccountMasters: async () => {
    const response = await axios.get(`${API_BASE_URL}/account/get-all-/`);
    return response.data;
  },

  assignAccount: async (payload) => {
    const response = await axios.post(`${API_BASE_URL}/User_Account/create-User-account`, payload);
    return response.data;
  }
};