import { Outlet } from "react-router-dom" 
import Header from "./Header" 
export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-[#F9FAFB] text-foreground">
     
      <Header />
      <main className="w-full max-w-[1440px] mx-auto">
       
      <div className="p-0"><Outlet /> </div>
           
        
      </main>
    </div>
  )
}