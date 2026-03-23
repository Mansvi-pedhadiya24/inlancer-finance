import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';
import Forgotpassword from './forgotpassword';
import UserManagment from './UserManagment';
import UserAccount from './UserAccount';
import Report from './Report';
import Layout from './Layout';
import { ThemeProvider } from "@/components/theme-provider"
import Account from './Account';
import UserTransactions from './UserTransaction';
import AuthGuard from './hooks/AuthGaurd';

function App(){
  return (
      <Routes>
        
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<Forgotpassword />} />  

        
        <Route element={<AuthGuard />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/user-management" element={<UserManagment />} />
            <Route path="/transaction" element={<UserTransactions />} />
            <Route path="/UserAccount" element={<UserAccount />} />
            <Route path="/Account" element={<Account />} />
            <Route path="/Report" element={<Report/>}/>            
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
  );
}export default App;