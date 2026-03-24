import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, Lock, KeyRound } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logoImg from '@/assets/inlancer-icon-dark.png'; // Tamara logo no path

export default function Forgotpassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  const API = import.meta.env.VITE_API_URL;

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/users/users/forgot-password-otp`, { email });
      if (res.data.status) {
        setStep(2);
        toast({ title: "OTP Sent!", description: "Please check your email." });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: err.response?.data?.detail || "Something went wrong" });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/users/users/reset-password-otp`, {
        email,
        otp,
        new_password: newPassword
      });
      if (res.data.status) {
        toast({ title: "Success!", description: "Password reset successfully." });
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Reset Failed", description: err.response?.data?.detail || "Invalid OTP" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      {/* LEFT SIDE: FORM AREA */}
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 p-8 lg:p-24">
        <div className="w-full max-w-[400px]">
          <div className="mb-8">
            <img src={logoImg} alt="Logo" className="h-12 w-auto object-contain" />
          </div>

          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            {step === 1 ? "Forgot Password?" : "Set New Password"}
          </h2>
          <p className="text-slate-500 text-sm mb-8">
            {step === 1 
              ? "No worries, we'll send you reset instructions." 
              : "Please enter the OTP and your new password below."}
          </p>

          <form onSubmit={step === 1 ? handleRequestOTP : handleResetPassword} className="space-y-5">
            {step === 1 ? (
              <div className="grid gap-2">
                <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email address*</Label>
                <Input 
                  id="email" 
                  type="email"
                  placeholder="Enter your email address" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)} 
                  className="py-6 border-slate-200 focus:ring-1 focus:ring-slate-400" 
                />
              </div>
            ) : (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="otp" className="text-sm font-semibold text-slate-700">OTP Code*</Label>
                  <Input 
                    id="otp" 
                    placeholder="Enter 6-digit code" 
                    required 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)} 
                    maxLength={6}
                    className="py-6 border-slate-200 tracking-[0.5em] font-bold text-center" 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password" name="password" className="text-sm font-semibold text-slate-700">New Password*</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••"
                    required 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)} 
                    className="py-6 border-slate-200"
                  />
                </div>
              </>
            )}

            <Button type="submit" className="w-full py-6 bg-[#0f172a] hover:bg-slate-800 text-white font-semibold transition-all" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {step === 1 ? "Send Reset Link" : "Update Password"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <button 
              type="button" 
              onClick={() => step === 2 ? setStep(1) : navigate("/login")} 
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Back to login
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: BRANDING AREA */}
      <div className="hidden lg:flex w-1/2 p-12">
        <div className="w-full h-full bg-[#1c1c1c] rounded-[40px] p-16 flex flex-col justify-between relative overflow-hidden">
          {/* Background Graphic Pattern */}
          <div className="absolute top-10 right-10 opacity-10 pointer-events-none">
             <svg width="300" height="300" viewBox="0 0 24 24" fill="white"><path d="M12 2L1 21h22L12 2z"/></svg>
          </div>

          <div className="relative z-10">
            <h1 className="text-white text-2xl font-bold leading-tight mb-6">
              Don't worry it happens!<br/>Resetting your password is quick and easy.
            </h1>
            <p className="text-slate-400 text-lg max-w-md">
              Just enter your registered email address below, and we'll send you a secure link to reset your password. Follow the instructions in the email!
            </p>
          </div>

          <div className="relative z-10 bg-white rounded-3xl p-8 flex flex-col gap-4 shadow-2xl">
              <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-slate-900 font-bold text-2xl">Follow the instructions</h3>
                    <p className="text-slate-500 text-sm mt-3 leading-relaxed">
                      If you don't see the email in your inbox, be sure to check your spam or junk folder.
                    </p>
                  </div>
                  <div className="bg-slate-100 p-3 rounded-xl">
                      <KeyRound className="w-6 h-6 text-slate-800" />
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