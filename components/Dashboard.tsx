
import React, { useEffect, useState } from 'react';
import { generateResponse } from '../services/geminiService';
import { DashboardResponse, DashboardStats, ViewState } from '../types';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
    FileText, DollarSign, AlertTriangle, TrendingUp, Loader2, ArrowUpRight, Activity, 
    Search, Bell, Settings, User, Briefcase, ShoppingBag, Star, TrendingDown, MoreHorizontal, UploadCloud, Plus 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
  userName?: string;
  userEmail?: string;
  userLogo?: string;
  userId?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, userName, userEmail, userLogo, userId }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<'monthly' | 'weekly'>('monthly');
  const apiBase = 'http://localhost:5000';
  const isDemoUser = userId === 'demo_user_001';

  // Mock data for new UI elements not provided by API yet
  const recentOrders = [
      { id: '#1023', product: 'Cement (50 Bags)', amount: '₹18,500', status: 'Pending', color: 'text-warning-500' },
      { id: '#1022', product: 'Steel Rods 12mm', amount: '₹42,000', status: 'Completed', color: 'text-success-500' },
      { id: '#1021', product: 'Excavation Service', amount: '₹8,000', status: 'Completed', color: 'text-success-500' },
      { id: '#1020', product: 'Bricks (2000)', amount: '₹12,000', status: 'Cancelled', color: 'text-error-500' },
  ];

  // Demo data ONLY for demo users
  const demoDashboardStats: DashboardStats = {
    total_invoices: 124,
    monthly_revenue: 450000,
    top_items: [
      { name: "Cement", value: 150000 },
      { name: "Steel", value: 120000 },
      { name: "Labor", value: 80000 },
      { name: "Bricks", value: 60000 },
    ],
    pending_payments: 45000,
    expense_summary: [
      { category: "Materials", amount: 200000 },
      { category: "Logistics", amount: 50000 },
      { category: "Payroll", amount: 120000 },
    ],
    inventory_alerts: ["Low stock: Cement (50 bags left)", "Reorder: Steel Rods"]
  };

  useEffect(() => {
    const fetchData = async () => {
      // For static webpage (no userId), show nothing - empty state
      if (!userId) {
        setStats(null);
        setLoading(false);
        return;
      }

      try {
        // Fetch real analytics data from API
        const response = await fetch(`${apiBase}/api/invoices/analytics?userId=${userId}`);
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.dashboard_stats) {
            // Check if user has any invoices
            if (data.dashboard_stats.total_invoices > 0) {
              // Returning user with data
              setStats(data.dashboard_stats);
            } else if (isDemoUser) {
              // Demo user - load demo data
              setStats(demoDashboardStats);
            } else {
              // New user with no invoices - show empty state
              setStats(null);
            }
            setLoading(false);
            return;
          }
        }
        
        // If API call fails or no data returned
        if (isDemoUser) {
          // Demo user - load demo data
          setStats(demoDashboardStats);
        } else {
          // Real user - show empty state (no fallback to demo data)
          setStats(null);
        }
      } catch (error) {
        console.error("Failed to load dashboard", error);
        // On error: demo users get demo data, real users get empty state
        if (isDemoUser) {
          setStats(demoDashboardStats);
        } else {
          setStats(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Listen for inventory update events
    const handleInventoryUpdate = () => {
      console.log('Inventory updated, refreshing dashboard analytics...');
      fetchData();
    };
    
    window.addEventListener('inventory-updated', handleInventoryUpdate);
    
    return () => {
      window.removeEventListener('inventory-updated', handleInventoryUpdate);
    };
  }, [userId, isDemoUser]);

  const CardSkeleton = () => (
    <div className="bg-surface-0 dark:bg-surface-800 p-6 rounded-2xl shadow-sm border border-surface-200 dark:border-surface-700 animate-pulse h-40"></div>
  );

  if (loading) {
    return (
      <div className="p-4 md:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
         {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
      </div>
    );
  }

  if (!stats) {
    // Empty state for new users with no data
    return (
      <div className="h-full flex flex-col lg:flex-row bg-[#F4F6FA] dark:bg-[#0D1117] transition-colors duration-300">
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="mb-6">
              <FileText className="h-20 w-20 mx-auto text-gray-300 dark:text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-text-light-primary dark:text-white mb-3">No Data Available</h2>
            <p className="text-text-light-tertiary dark:text-text-dark-tertiary mb-6">
              You haven't uploaded any invoices yet. Get started by uploading your first invoice to see analytics and insights.
            </p>
            <button
              onClick={() => onNavigate(ViewState.INVOICE)}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-all inline-flex items-center gap-2"
            >
              <UploadCloud className="h-5 w-5" />
              Upload Your First Invoice
            </button>
          </div>
        </div>
      </div>
    );
  }

  const MONTH_DATA = [
      { name: 'Jan', income: 4000 },
      { name: 'Feb', income: 3000 },
      { name: 'Mar', income: 2000 },
      { name: 'Apr', income: 2780 },
      { name: 'May', income: 1890 },
      { name: 'Jun', income: 2390 },
      { name: 'Jul', income: 3490 },
      { name: 'Aug', income: 4200 }, // Highlight
      { name: 'Sep', income: 3100 },
  ];

  const WEEKLY_DATA = [
      { name: 'Mon', income: 800 },
      { name: 'Tue', income: 1200 },
      { name: 'Wed', income: 950 },
      { name: 'Thu', income: 1100 },
      { name: 'Fri', income: 1500 },
      { name: 'Sat', income: 1800 },
      { name: 'Sun', income: 600 },
  ];

  const currentChartData = chartView === 'monthly' ? MONTH_DATA : WEEKLY_DATA;

  // Derive Display Name
  const displayInitials = userName 
    ? userName.substring(0, 2).toUpperCase() 
    : userEmail?.substring(0, 2).toUpperCase() || "BG";
  
  const displayName = userName || "Business Owner";
  const displayRole = userEmail || "Administrator";

  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#F4F6FA] dark:bg-[#0D1117] transition-colors duration-300">
        
        {/* === CENTER COLUMN: MAIN CONTENT === */}
        <div className="flex-1 flex flex-col min-w-0">
            
            {/* Top Navbar (Glassmorphism) - Hidden on Mobile, Visible on md+ */}
            <header className="sticky top-0 z-20 px-4 py-3 md:px-6 md:py-4 flex items-center justify-between bg-[#F4F6FA]/90 dark:bg-[#0D1117]/90 backdrop-blur-md border-b border-transparent dark:border-surface-700">
                <div className="relative w-full max-w-sm xl:max-w-md hidden md:block">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search for invoices, products..." 
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#1C2431] border border-transparent focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-text-light-primary dark:text-[#E6EDF3] shadow-sm transition-all"
                    />
                </div>
                
                {/* Mobile Title (visible only on mobile when layout header is hidden/compact) */}
                <div className="md:hidden font-bold text-lg dark:text-white">Dashboard</div>
                
                <div className="flex items-center gap-2 md:gap-4 ml-auto">
                    <button className="p-2 rounded-full bg-white dark:bg-[#1C2431] text-text-light-secondary dark:text-[#E6EDF3] hover:text-primary-500 transition relative shadow-sm">
                        <Bell size={20} />
                        <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-[#1C2431]"></span>
                    </button>
                    <button 
                        onClick={() => onNavigate(ViewState.SETTINGS)}
                        className="hidden md:block p-2 rounded-full bg-white dark:bg-[#1C2431] text-text-light-secondary dark:text-[#E6EDF3] hover:text-primary-500 transition shadow-sm"
                    >
                        <Settings size={20} />
                    </button>
                    <div className="flex items-center gap-3 pl-2">
                        <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-200 dark:bg-surface-700 overflow-hidden shadow-lg border border-white/20">
                            {userLogo ? (
                                <img src={userLogo} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-tr from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-xs md:text-sm">
                                    {displayInitials}
                                </div>
                            )}
                        </div>
                        <div className="hidden lg:block">
                            <p className="text-sm font-bold text-text-light-primary dark:text-[#E6EDF3]">{displayName}</p>
                            <p className="text-xs text-text-light-muted dark:text-gray-500">{displayRole}</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-4 md:p-6 space-y-6">
                
                {/* Quick Action: Add Product Button */}
                <div className="flex justify-end">
                    <button
                        onClick={() => onNavigate(ViewState.INVENTORY)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/30 transition-all transform hover:scale-105"
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                </div>
                
                {/* 1. Highlight Cards - Stack on mobile, side-by-side on md+ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    {/* Sales Card */}
                    <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700 relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-sm font-medium text-text-light-tertiary dark:text-gray-400">Total Sales</p>
                                <h3 className="text-2xl md:text-3xl font-bold text-text-light-primary dark:text-white mt-1">₹{stats.monthly_revenue.toLocaleString()}</h3>
                            </div>
                            <div className="p-2 bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400 rounded-lg">
                                <TrendingUp size={20} />
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div className="flex items-center text-xs font-semibold text-success-500 bg-success-50 dark:bg-success-500/10 px-2 py-1 rounded-md">
                                <ArrowUpRight size={14} className="mr-1" /> +12.5%
                            </div>
                            <div className="h-10 w-24">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={MONTH_DATA}>
                                        <defs>
                                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#219EFF" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#219EFF" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <Area type="monotone" dataKey="income" stroke="#219EFF" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Expenses Card */}
                    <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700 relative overflow-hidden group">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-sm font-medium text-text-light-tertiary dark:text-gray-400">Total Expenses</p>
                                <h3 className="text-2xl md:text-3xl font-bold text-text-light-primary dark:text-white mt-1">₹{(stats.monthly_revenue * 0.65).toLocaleString()}</h3>
                            </div>
                            <div className="p-2 bg-secondary-50 dark:bg-secondary-500/10 text-secondary-600 dark:text-secondary-400 rounded-lg">
                                <TrendingDown size={20} />
                            </div>
                        </div>
                        <div className="flex items-end justify-between">
                            <div className="flex items-center text-xs font-semibold text-error-500 bg-error-50 dark:bg-error-500/10 px-2 py-1 rounded-md">
                                <ArrowUpRight size={14} className="mr-1" /> +2.4%
                            </div>
                             <div className="h-10 w-24">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={MONTH_DATA}>
                                        <defs>
                                            <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#2EE4CF" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#2EE4CF" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <Area type="monotone" dataKey="income" stroke="#2EE4CF" strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Total Income Chart */}
                <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Total Income</h3>
                            <p className="text-xs text-text-light-tertiary dark:text-gray-500">
                                {chartView === 'monthly' ? 'Yearly performance' : 'Weekly performance'}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 bg-surface-50 dark:bg-surface-800 rounded-lg p-1 self-start sm:self-auto">
                            <button 
                                onClick={() => setChartView('monthly')}
                                className={`px-3 py-1 text-xs font-medium rounded-md shadow-sm transition ${chartView === 'monthly' ? 'bg-white dark:bg-surface-700 text-text-light-primary dark:text-white' : 'text-text-light-secondary dark:text-gray-400 hover:text-text-light-primary'}`}
                            >
                                Monthly
                            </button>
                            <button 
                                onClick={() => setChartView('weekly')}
                                className={`px-3 py-1 text-xs font-medium rounded-md shadow-sm transition ${chartView === 'weekly' ? 'bg-white dark:bg-surface-700 text-text-light-primary dark:text-white' : 'text-text-light-secondary dark:text-gray-400 hover:text-text-light-primary'}`}
                            >
                                Weekly
                            </button>
                        </div>
                    </div>
                    <div className="h-56 md:h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentChartData} barSize={32}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EE" opacity={0.2} />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#9CA3B5', fontSize: 12}} 
                                    dy={10} 
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#9CA3B5', fontSize: 12}} 
                                    width={35}
                                />
                                <Tooltip 
                                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                                    contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Bar 
                                    dataKey="income" 
                                    fill="#219EFF" 
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 3. Popular Products Table */}
                <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Popular Products</h3>
                        <button 
                            onClick={() => onNavigate(ViewState.INVENTORY)}
                            className="text-sm font-medium text-primary-500 hover:text-primary-600 transition"
                        >
                            View All
                        </button>
                    </div>
                    <div className="overflow-x-auto -mx-5 md:-mx-6 px-5 md:px-6">
                        <table className="min-w-[600px] w-full">
                            <thead>
                                <tr className="border-b border-surface-100 dark:border-surface-700">
                                    <th className="text-left py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Product Name</th>
                                    <th className="text-left py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="text-right py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="text-right py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                                {stats.top_items.slice(0, 4).map((item, idx) => (
                                    <tr key={idx} className="group hover:bg-surface-50 dark:hover:bg-surface-800/50 transition duration-150">
                                        <td className="py-4">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-xl bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-lg mr-3 shadow-inner flex-shrink-0">
                                                    {['🧱', '🔩', '🔨', '🏗️'][idx % 4]}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-text-light-primary dark:text-white group-hover:text-primary-500 transition">{item.name}</p>
                                                    <p className="text-xs text-text-light-muted dark:text-gray-500">Updated today</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 text-sm text-text-light-secondary dark:text-gray-400">Construction</td>
                                        <td className="py-4 text-right text-sm font-bold text-text-light-primary dark:text-white">₹{item.value.toLocaleString()}</td>
                                        <td className="py-4 text-right">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-50 dark:bg-success-500/10 text-success-600 dark:text-success-400">
                                                In Stock
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        {/* === RIGHT COLUMN: WIDGETS === */}
        {/* On Mobile/Tablet: Stacks below main content. On Desktop: Fixed width sidebar */}
        <div className="w-full lg:w-80 bg-white dark:bg-[#1C2431] border-t lg:border-t-0 lg:border-l border-transparent dark:border-surface-700 p-4 md:p-6 flex flex-col gap-6 shrink-0">
             
             {/* User Stats - Horizontal on mobile, stacked on desktop */}
             <div className="bg-[#F4F6FA] dark:bg-[#0D1117] rounded-2xl p-4">
                 <h4 className="text-sm font-bold text-text-light-primary dark:text-white mb-4">Quick Stats</h4>
                 <div className="grid grid-cols-2 gap-3">
                     <div className="bg-white dark:bg-[#1C2431] p-3 rounded-xl shadow-sm text-center">
                         <ShoppingBag size={20} className="mx-auto text-primary-500 mb-1" />
                         <p className="text-lg font-bold text-text-light-primary dark:text-white">124</p>
                         <p className="text-[10px] text-text-light-muted uppercase font-semibold">Products</p>
                     </div>
                     <div className="bg-white dark:bg-[#1C2431] p-3 rounded-xl shadow-sm text-center">
                         <User size={20} className="mx-auto text-secondary-500 mb-1" />
                         <p className="text-lg font-bold text-text-light-primary dark:text-white">8.5k</p>
                         <p className="text-[10px] text-text-light-muted uppercase font-semibold">Clients</p>
                     </div>
                 </div>
             </div>

             {/* Recent Orders - Scrollable on mobile if needed */}
             <div className="flex-1">
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-text-light-primary dark:text-white">Recent Activity</h4>
                    <button className="text-xs text-primary-500 hover:underline">See All</button>
                 </div>
                 <div className="space-y-3">
                     {recentOrders.map((order, i) => (
                         <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition cursor-pointer border border-transparent hover:border-surface-200 dark:hover:border-surface-700">
                             <div className="flex items-center gap-3">
                                 <div className="h-8 w-8 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-text-light-secondary dark:text-gray-400 text-xs font-bold flex-shrink-0">
                                     {['CM', 'ST', 'EX', 'BR'][i]}
                                 </div>
                                 <div className="min-w-0">
                                     <p className="text-sm font-semibold text-text-light-primary dark:text-white truncate">{order.product}</p>
                                     <p className="text-xs text-text-light-muted dark:text-gray-500 truncate">{order.id} • <span className={order.color}>{order.status}</span></p>
                                 </div>
                             </div>
                             <div className="text-right flex-shrink-0 ml-2">
                                 <p className="text-sm font-bold text-text-light-primary dark:text-white">{order.amount}</p>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
        </div>
    </div>
  );
};
