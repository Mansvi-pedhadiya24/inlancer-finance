import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Users, PlusCircle, LogOut } from 'lucide-react';
import logoImg from '@/assets/inlancer-dark-logo.png';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Dynamic user data logic
  const [userData, setUserData] = useState({
    first_name: "mansvi Pedhadiya",
    email: "mansvi@gmail.com"
  });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserData({
          first_name: parsedUser.first_name || "mansvi Pedhadiya",
          email: parsedUser.email || "mansvi@gmail.com"
        });
      } catch (e) { console.error(e); }
    }
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Transactions', path: '/transaction' },
    { name: 'Users', path: '/user-management' },
    { name: 'Report', path: '/Report' },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="w-full bg-white border-b border-gray-200 px-8 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-10">
        <Link to="/" className="flex items-center gap-2">
          <img src={logoImg} alt="Inlancer Logo" className="h-8 w-auto object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`text-[13px] font-semibold transition-all relative py-2 ${
                location.pathname === item.path 
                ? 'text-black after:absolute after:bottom-[-13px] after:left-0 after:w-full after:h-[2px] after:bg-black' 
                : 'text-gray-500 hover:text-black'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200 hover:bg-gray-200 transition-all overflow-hidden focus:outline-none">
              <span className="text-xs font-bold text-gray-600 uppercase">
                {userData.first_name.charAt(0)}
              </span>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64 p-2 mt-2 rounded-2xl shadow-2xl border border-gray-100 bg-white">
            <div className="flex items-center gap-3 p-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center text-white font-bold uppercase">
                {userData.first_name.charAt(0)}
              </div>
              <div className="flex flex-col">
                <span className="text-[14px] font-bold text-gray-900 leading-tight">{userData.first_name}</span>
                <span className="text-[12px] text-gray-400">{userData.email}</span>
              </div>
            </div>

            <DropdownMenuSeparator className="mx-2 bg-gray-100" />

            <div className="py-1">
              <DropdownMenuItem className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl hover:bg-gray-50 focus:bg-gray-50 outline-none group">
                <User size={18} className="text-gray-400 group-hover:text-black" />
                <span className="text-[13px] font-medium text-gray-700">My account</span>
              </DropdownMenuItem>

              {/* FIXED: Accounts click path set to /accounts */}
              <DropdownMenuItem 
                onClick={() => navigate("/Account")} 
                className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl hover:bg-gray-50 focus:bg-gray-50 outline-none group"
              >
                <Users size={18} className="text-gray-400 group-hover:text-black" />
                <span className="text-[13px] font-medium text-gray-700">Accounts</span>
              </DropdownMenuItem>

              <DropdownMenuItem className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl hover:bg-gray-50 focus:bg-gray-50 outline-none group">
                <PlusCircle size={18} className="text-gray-400 group-hover:text-black" />
                <span className="text-[13px] font-medium text-gray-700">Add account</span>
              </DropdownMenuItem>
            </div>

            <DropdownMenuSeparator className="mx-2 bg-gray-100" />

            <DropdownMenuItem 
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl text-red-600 hover:bg-red-50 focus:bg-red-50 outline-none mt-1"
            >
              <LogOut size={18} strokeWidth={2.5} />
              <span className="text-[13px] font-bold">Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;