import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import logoImg from '@/assets/inlancer-icon-dark.png'; 

function Signup() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    status: 0 
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API = import.meta.env.VITE_API_URL;

  const handleSubmit = async (e) => {    
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/users/users/registration`, formData);
      if (response.status === 200 || response.status === 201) {
        alert("Registration Successful! Please Login.");
        navigate('/login'); 
      }
    } catch (err) {
      alert("Registration Failed: " + (err.response?.data?.detail || "Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      {/* LEFT SIDE: FORM AREA */}
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 p-8 lg:p-20">
        <div className="w-full max-w-[420px]">
          {/* Logo */}
          <div className="mb-6">
            <img src={logoImg} alt="Inlancer Logo" className="h-10 w-auto object-contain" />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h2>
          <p className="text-slate-500 text-sm mb-6">Let's get started with your 30 days free trial</p>

          <Button variant="outline" className="w-full mb-6 border-slate-200 py-6 hover:bg-slate-50 flex gap-2">
            <img src="https://www.svgrepo.com/show/355037/google.svg" className="w-4 h-4" alt="google" />
            Login with Google
          </Button>

          <div className="relative mb-6 text-center">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
            <span className="relative bg-white px-4 text-xs text-slate-400 uppercase">Or</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="first_name" className="text-sm font-semibold text-slate-700">First Name*</Label>
                <Input 
                  id="first_name" 
                  placeholder="first name " 
                  required 
                  onChange={(e) => setFormData({...formData, first_name: e.target.value})} 
                  className="py-6 border-slate-200" 
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="last_name" className="text-sm font-semibold text-slate-700">Last Name*</Label>
                <Input 
                  id="last_name" 
                  placeholder="last name" 
                  required 
                  onChange={(e) => setFormData({...formData, last_name: e.target.value})} 
                  className="py-6 border-slate-200" 
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email address*</Label>
              <Input 
                id="email" 
                type="email"
                placeholder="Enter your email address" 
                required 
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                className="py-6 border-slate-200" 
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="password" name="password" className="text-sm font-semibold text-slate-700">Password*</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••"
                required 
                onChange={(e) => setFormData({...formData, password: e.target.value})} 
                className="py-6 border-slate-200"
              />
            </div>

            <div className="flex items-center space-x-2 py-2">
              <Checkbox id="terms" required />
              <label htmlFor="terms" className="text-xs font-medium text-slate-600 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                I agree to all Term, privacy Policy and Fees
              </label>
            </div>

            <Button type="submit" className="w-full py-6 bg-[#0f172a] hover:bg-slate-800 text-white font-semibold transition-all" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign Up to Inlancer
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account? <span onClick={() => navigate('/login')} className="text-slate-900 font-bold cursor-pointer hover:underline">Log in</span>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE: BRANDING AREA */}
      <div className="hidden lg:flex w-1/2 p-10">
        <div className="w-full h-full bg-[#1c1c1c] rounded-[40px] p-16 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative Pattern */}
          <div className="absolute top-1/4 left-0 opacity-10 pointer-events-none">
             <svg width="400" height="400" viewBox="0 0 24 24" fill="white"><path d="M12 2L1 21h22L12 2z"/></svg>
          </div>

          <div className="relative z-10">
            <h1 className="text-white text-4xl font-bold leading-tight mb-6">
              Create your account to get started.
            </h1>
            <p className="text-slate-400 text-lg max-w-md">
              Your account will allow you to securely save your progress, customize your preferences, and stay connected across all your devices.
            </p>
          </div>

          <div className="relative z-10 bg-white rounded-3xl p-10 flex flex-col gap-4 shadow-2xl">
              <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-slate-900 font-bold text-2xl">We're excited to you join our community</h3>
                    <p className="text-slate-500 text-sm mt-3 leading-relaxed">
                      Your account will allow you to securely save your progress, customize your preferences.
                    </p>
                  </div>
                  <div className="bg-slate-100 p-3 rounded-xl">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
              </div>
              
              <div className="flex -space-x-3 mt-4">
                  {[1,2,3].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200"></div>
                  ))}
                  <div className="w-10 h-10 rounded-full border-4 border-white bg-slate-900 text-white text-xs flex items-center justify-center font-bold">+3645</div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;