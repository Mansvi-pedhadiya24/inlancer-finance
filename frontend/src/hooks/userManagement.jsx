import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { userServices } from "@/services/userManagement_services";

export const UserManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false); 
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userServices.getAllUsers();
      setUsers(res.data.data || res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUserClick = (user) => {
    setViewUser(user);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
  

  let firstName = "";
  let lastName = "";

  if (formData.has("last_name")) {
    firstName = formData.get("first_name")?.toString().trim() || "";
    lastName = formData.get("last_name")?.toString().trim() || "."; 
  } else {
    
    const fullName = formData.get("first_name")?.toString().trim() || "";
    const nameParts = fullName.split(/\s+/);
    firstName = nameParts[0] || "";
    lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : ".";
  }

  console.log("Final Name being sent:", { firstName, lastName });

  try {
    if (selectedUser) {
      
      const updatePayload = {
        first_name: firstName,
        last_name: lastName,
        email: formData.get("email"),
        contact: formData.get("contact"),
        phone_code: "+91",
        status: 0,
      };
      await userServices.updateUser(selectedUser.id, updatePayload);
      alert("User updated successfully");
      setIsEditOpen(false); 
    } else {
     
      formData.set("first_name", firstName);
      formData.set("last_name", lastName);
    
      if (!formData.has("phone_code")) formData.append("phone_code", "+91");
      if (!formData.has("role_id")) formData.append("role_id", "1");
      if (!formData.has("status")) formData.append("status", "0");

      await userServices.createUser(formData);
      alert("User created successfully");
      setIsDialogOpen(false);
    }
    fetchUsers();
  } catch (err) {
    console.error("API Error Detail:", err.response?.data);
    alert(err.response?.data?.detail || "Operation failed");
  }
};

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await userServices.deleteUser(id);
      alert("Deleted successfully");
      fetchUsers();
    } catch (err) {
      alert("Delete Failed");
    }
  };

  const filteredUsers = users.filter(user => {
    const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
    const email = (user.email || "").toLowerCase();
    return fullName.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  return {
    filteredUsers, searchTerm, setSearchTerm, loading, 
    isDialogOpen, setIsDialogOpen, 
    isEditOpen, setIsEditOpen,
    selectedUser, setSelectedUser,
    handleSubmit, handleDelete,
    viewUser, setViewUser, handleUserClick
  };
};