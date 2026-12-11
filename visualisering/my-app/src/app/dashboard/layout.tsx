import { Suspense } from "react";
import Sidebar from "./components/Sidebar";

export default function DashboardLayout(
{children,}:{children: React.ReactNode;}) 
{
  return (
    <div className="dashboard-shell flex">
      
      <Suspense fallback={null}>
        <Sidebar/>
      </Suspense>
      
      <main className="dashboard-main">
        {children}
      </main>
    </div>
  );
}