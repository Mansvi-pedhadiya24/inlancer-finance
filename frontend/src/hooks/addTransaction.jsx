import { useState, useEffect, use } from "react";
import { transactionService } from "@/services/transaction_services";
import axios from "axios";

export const useAddTransaction = (onRefresh, onClose) => {
  const [formData, setFormData] = useState({
    type: "deposit",
    amount: "",
    details: "",
    from_id: "",
    from_sub_id: "", 
    to_id: "",
    to_sub_id: ""    
  });

  const [loading, setLoading] = useState(false);
  const [subAccounts, setSubAccounts] = useState([]); 
  const [senderBanks, setSenderBanks] = useState([]);
  const [receiverBanks, setReceiverBanks] = useState([]);

  useEffect(() => {
    if(formData.from_id) {
      axios.get(`http://127.0.0.1:8001/sub-accounts/sub-accounts/user/${formData.from_id}`)
        .then(res => setSenderBanks(res.data.data || []))
        .catch(()=>setSenderBanks([]));
    }
}, [formData.from_id]);

  useEffect(() => {
    if(formData.to_id) {
      axios.get(`http://127.0.0.1:8001/sub-accounts/sub-accounts/user/${formData.to_id}`)
        .then(res => setReceiverBanks(res.data.data || []))
        .catch(()=>setReceiverBanks([]));
    }
}, [formData.to_id]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
 

  const handleSave = async () => {
    try {
      setLoading(true);
      let res;
      const amountval = parseFloat(formData.amount);
      
      if (formData.type === "transfer") {
        res = await transactionService.transfer({
        from_account_id: parseInt(formData.from_id),
        from_sub_id: formData.from_sub_id ? parseInt(formData.from_sub_id) : null,
        to_account_id: parseInt(formData.to_id),
        to_sub_id: formData.to_sub_id ? parseInt(formData.to_sub_id) : null,
        amount: amountval,
        details: formData.details
      });
      } else if (formData.type === "deposit") {
        res = await transactionService.deposit({
          id: parseInt(formData.to_id),
          sub_id: formData.to_sub_id ? parseInt(formData.to_sub_id) : null,
          amount: amountval,
          details: formData.details
        });
      } else {
        // Withdraw
        res = await transactionService.withdraw({
          id: parseInt(formData.from_id),
          sub_id: formData.from_sub_id ? parseInt(formData.from_sub_id) : null,
          amount: amountval,
          details: formData.details
        });
      }

      if (res.data.status && res && res.data) {
        onRefresh(); 
        onClose();   
        setFormData({ 
          type: "deposit", amount: "", details: "", 
          from_id: "", from_sub_id: "", 
          to_id: "", to_sub_id: "" 
        });
      }
    } catch (err) {
      console.error("Error saving transaction:", err);
    } finally {
      setLoading(false);
    }
  };

  return { formData, updateField, handleSave, loading, subAccounts ,senderBanks, receiverBanks};
};