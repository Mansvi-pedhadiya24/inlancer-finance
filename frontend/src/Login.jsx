import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import logoImg from '@/assets/inlancer-icon-dark.png';


export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API = import.meta.env.VITE_API_URL;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/users/users/login`, {
        email: email,
        password: password,
      });

      if (response.data.access_token) {
        localStorage.setItem("token", response.data.access_token);
        const userRole = response.data.role_id || response.data.role;
        localStorage.setItem("role_id", userRole);
        
        if (userRole === 1) {
          navigate('/dashboard');
        } else {
          navigate('/user-management');
        }
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      {/* LEFT SIDE: FORM AREA */}
      <div className="flex flex-col justify-center items-center w-full lg:w-1/2 p-8 lg:p-24">
        <div className="w-full max-w-[400px]">
          {/* Logo Placeholder */}
          <div className="mb-8">
             <div className="w-10 h-10  rounded-lg transform rotate-45">
              <img src={logoImg} alt="Inlancer Logo" className="h-12 w-auto object-contain" />
             </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome Back</h2>
          <p className="text-slate-500 text-sm mb-8">Welcome back! Select method to login:</p>

          <Button variant="outline" className="w-full mb-6 border-slate-200 py-6 hover:bg-slate-50 flex gap-2">
            <img src="https://www.svgrepo.com/show/355037/google.svg" className="w-4 h-4" alt="google" />
            Login with Google
          </Button>

          <div className="relative mb-8 text-center">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
            <span className="relative bg-white px-4 text-xs text-slate-400 uppercase">or Continue with Email</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email address*</Label>
              <Input 
                id="email" 
                placeholder="Enter your email address" 
                required 
                onChange={(e) => setEmail(e.target.value)} 
                className="py-6 border-slate-200 focus:ring-1 focus:ring-slate-400" 
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="password" name="password" className="text-sm font-semibold text-slate-700">Password*</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)} 
                className="py-6 border-slate-200 focus:ring-1 focus:ring-slate-400"
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" />
                <label htmlFor="remember" className="text-xs font-medium text-slate-600 cursor-pointer">Remember Me</label>
              </div>
              <Button type="button" variant="link" onClick={() => navigate('/forgot-password')} className="p-0 h-auto text-xs font-medium text-slate-600">
                Forgot Password?
              </Button>
            </div>

            <Button type="submit" className="w-full py-6 bg-[#0f172a] hover:bg-slate-800 text-white font-semibold transition-all" disabled={loading}>
              {loading ? "Signing in..." : "Sign in to Inlancer"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            New on our platform? <span onClick={() => navigate('/signup')} className="text-slate-900 font-bold cursor-pointer hover:underline">Create an account</span>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE: BRANDING AREA (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 p-10">
        <div className=" bg-[#1c1c1c] rounded-[40px] p-16 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Background Icon/Pattern */}
          <div className="absolute top-1/4 left-0 opacity-10">
             <svg width="400" height="400" viewBox="0 0 24 24" fill="white"><path d="M12 2L1 21h22L12 2z"/></svg>
          </div>

          <div className="relative z-10">
            <h1 className="text-white text-3xl font-bold leading-tight mb-6">Welcome back!<br/>Please sign in to your Inlancer account</h1>
            <p className="text-slate-400 text-lg max-w-md">
              Thank you for registering! Please check your inbox and click the verification link to activate your account.
            </p>
          </div>

          <div className="relative z-8 bg-white rounded-2xl p-10 flex flex-col gap-4 shadow-2xl">
              <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-slate-900 font-bold text-xl">Please enter your login details</h3>
                    <p className="text-slate-500 text-sm mt-2">Stay connected with Inlancer now for the latest updates and news.</p>
                  </div>
                  <div className="bg-slate-100 p-2 rounded-lg">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                  </div>
              </div>
              
              {/* Avatar group mockup */}
              <div className="flex -space-x-2 mt-4">
                  {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200"></div>
                  ))}
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-800 text-white text-[10px] flex items-center justify-center font-bold">+38k</div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;