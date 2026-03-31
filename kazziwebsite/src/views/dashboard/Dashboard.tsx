import { useState } from 'react';
import Header from '../../components/Header';
import Sidebar from '../../components/Sidebar';

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} />
      <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />
      
      {/* Main Content */}
      <main className="lg:ml-64 mt-16 p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-[#07406F] mb-4">Welcome to your Dashboard</h2>
          <p className="text-gray-600">
            You have successfully logged in. This is your admin dashboard where you can manage your application.
          </p>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#ACDDF8]/20 p-6 rounded-lg border border-[#ACDDF8]">
              <h3 className="text-lg font-semibold text-[#07406F]">Statistics</h3>
              <p className="text-gray-600 mt-2">View your application statistics and metrics.</p>
            </div>
            
            <div className="bg-[#ACDDF8]/20 p-6 rounded-lg border border-[#ACDDF8]">
              <h3 className="text-lg font-semibold text-[#07406F]">Users</h3>
              <p className="text-gray-600 mt-2">Manage user accounts and permissions.</p>
            </div>
            
            <div className="bg-[#ACDDF8]/20 p-6 rounded-lg border border-[#ACDDF8]">
              <h3 className="text-lg font-semibold text-[#07406F]">Settings</h3>
              <p className="text-gray-600 mt-2">Configure your application settings.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;