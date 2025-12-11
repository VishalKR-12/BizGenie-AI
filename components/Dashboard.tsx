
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

interface QuickStats {
  totalUsers: number;
  totalInvoices: number;
  processedToday: number;
  vendors: number;
  totalProducts: number;
  accuracy: number;
  monthlyUploadCount: number;
  failedCount: number;
}

interface PopularProduct {
  name: string;
  count: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, userName, userEmail, userLogo, userId }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<'monthly' | 'weekly'>('monthly');
  const [monthlyChartData, setMonthlyChartData] = useState<{ name: string; income: number }[]>([]);
  const apiBase = 'http://localhost:5000';
  const isDemoUser = userId === 'demo_user_001';
  const [inventoryStats, setInventoryStats] = useState<any | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [quickStats, setQuickStats] = useState<QuickStats | null>(null);
  const [quickStatsLoading, setQuickStatsLoading] = useState(false);
  const [quickStatsError, setQuickStatsError] = useState<string | null>(null);
  const [popularProducts, setPopularProducts] = useState<PopularProduct[]>([]);
  const [popularLoading, setPopularLoading] = useState(false);
  const [popularError, setPopularError] = useState<string | null>(null);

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

  const demoMonthlyChartData: { name: string; income: number }[] = [
    { name: 'Jan', income: 4000 },
    { name: 'Feb', income: 3000 },
    { name: 'Mar', income: 2000 },
    { name: 'Apr', income: 2780 },
    { name: 'May', income: 1890 },
    { name: 'Jun', income: 2390 },
    { name: 'Jul', income: 3490 },
    { name: 'Aug', income: 4200 },
    { name: 'Sep', income: 3100 },
  ];

  const demoStockLevels = [
    { name: 'Cement Bags', quantity: 120, status: 'In Stock', category: 'Materials' },
    { name: 'Steel Rods', quantity: 80, status: 'In Stock', category: 'Materials' },
    { name: 'Bricks', quantity: 5000, status: 'In Stock', category: 'Materials' },
    { name: 'Concrete Mix', quantity: 45, status: 'Low Stock', category: 'Materials' },
    { name: 'Safety Helmets', quantity: 30, status: 'In Stock', category: 'Safety' },
  ];

  const demoCategoryDistribution = [
    { category: 'Materials', quantity: 5200 },
    { category: 'Safety', quantity: 120 },
    { category: 'Tools', quantity: 80 },
    { category: 'Services', quantity: 40 },
  ];

  const demoInventoryTrend = [
    { month: '2025-01', totalQty: 4000 },
    { month: '2025-02', totalQty: 4300 },
    { month: '2025-03', totalQty: 4200 },
    { month: '2025-04', totalQty: 4500 },
    { month: '2025-05', totalQty: 4400 },
    { month: '2025-06', totalQty: 4600 },
  ];

  useEffect(() => {
    const fetchData = async () => {
      // For static webpage (no userId), show nothing - empty state
      if (!userId) {
        setStats(null);
        setLoading(false);
        return;
      }

      try {
        // Fetch real dashboard summary data from API
        const response = await fetch(`${apiBase}/api/dashboard/summary?userId=${userId}`);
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
        
        // If API call fails or no data returned for invoices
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

    const fetchQuickStats = async () => {
      if (!userId) return;
      try {
        setQuickStatsLoading(true);
        setQuickStatsError(null);
        const res = await fetch(`${apiBase}/api/dashboard/quick-stats?userId=${userId}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch quick stats (${res.status})`);
        }
        const data = await res.json();
        setQuickStats(data);
      } catch (err: any) {
        console.error('Failed to load quick stats', err);
        setQuickStats(null);
        setQuickStatsError(err.message || 'Failed to load quick stats');
      } finally {
        setQuickStatsLoading(false);
      }
    };

    const fetchPopularProducts = async () => {
      if (!userId) return;
      try {
        setPopularLoading(true);
        setPopularError(null);
        const res = await fetch(`${apiBase}/api/dashboard/popular-products?userId=${userId}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch popular products (${res.status})`);
        }
        const data = await res.json();
        setPopularProducts(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error('Failed to load popular products', err);
        setPopularProducts([]);
        setPopularError(err.message || 'Failed to load popular products');
      } finally {
        setPopularLoading(false);
      }
    };

    const fetchInventoryData = async () => {
      if (!userId) return;

      try {
        const params = new URLSearchParams({ userId });
        if (isDemoUser) params.append('isDemo', 'true');

        const res = await fetch(`${apiBase}/api/inventory/stats?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setInventoryStats(data);
        } else {
          setInventoryStats(null);
        }
      } catch (err) {
        console.error('Failed to load inventory stats', err);
        setInventoryStats(null);
      }
    };

    const fetchActivity = async () => {
      if (!userId) return;

      try {
        const params = new URLSearchParams({ userId, limit: '10' });
        if (isDemoUser) params.append('isDemo', 'true');

        const res = await fetch(`${apiBase}/api/inventory/activity?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setRecentActivity(data);
        } else {
          setRecentActivity([]);
        }
      } catch (err) {
        console.error('Failed to load inventory activity', err);
        setRecentActivity([]);
      }
    };

    const fetchMonthly = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`${apiBase}/api/dashboard/monthly?userId=${userId}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.monthly)) {
            setMonthlyChartData(data.monthly);
            return;
          }
        }
        // Fallback for demo users if no data
        if (isDemoUser) {
          setMonthlyChartData(demoMonthlyChartData);
        } else {
          setMonthlyChartData([]);
        }
      } catch {
        if (isDemoUser) {
          setMonthlyChartData(demoMonthlyChartData);
        } else {
          setMonthlyChartData([]);
        }
      }
    };

    fetchData();
    fetchMonthly();
    fetchInventoryData();
    fetchActivity();
    fetchQuickStats();
    fetchPopularProducts();
    
    // Listen for inventory update events
    const handleInventoryUpdate = () => {
      console.log('Inventory updated, refreshing dashboard analytics & inventory stats...');
      fetchData();
      fetchInventoryData();
      fetchActivity();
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

  const currentChartData = isDemoUser ? demoMonthlyChartData : monthlyChartData;

  // Inventory-derived chart data
  const stockLevelData = isDemoUser
    ? demoStockLevels
    : inventoryStats?.stockLevels || [];
  const categoryDistributionData = isDemoUser
    ? demoCategoryDistribution
    : inventoryStats?.categoryDistribution || [];
  const inventoryTrendData = isDemoUser
    ? demoInventoryTrend
    : inventoryStats?.monthlyTrend || [];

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
                                    <AreaChart data={currentChartData}>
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
                                    <AreaChart data={currentChartData}>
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

                {/* 3. Inventory Overview (Stock Levels & Categories) */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
                  {/* Stock Levels Bar Chart */}
                  <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Inventory Stock Levels</h3>
                      <span className="text-xs text-text-light-tertiary dark:text-gray-500">
                        {stockLevelData.length > 0 ? `${stockLevelData.length} items` : 'No data yet'}
                      </span>
                    </div>
                    {stockLevelData.length === 0 ? (
                      <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">
                        No inventory data yet. Add items in the Inventory Hub to see stock level visuals here.
                      </p>
                    ) : (
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stockLevelData.slice(0, 8)} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EE" opacity={0.2} />
                            <XAxis
                              dataKey="name"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#9CA3B5', fontSize: 11 }}
                              dy={10}
                              interval={0}
                              tickFormatter={(value: string) => (value.length > 10 ? `${value.slice(0, 9)}…` : value)}
                            />
                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#9CA3B5', fontSize: 11 }}
                              width={40}
                            />
                            <Tooltip
                              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                              contentStyle={{
                                borderRadius: '12px',
                                border: 'none',
                                backgroundColor: '#1e293b',
                                color: '#fff',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                              }}
                            />
                            <Bar dataKey="quantity" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Category Distribution Pie Chart */}
                  <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Category Distribution</h3>
                      <span className="text-xs text-text-light-tertiary dark:text-gray-500">
                        {categoryDistributionData.length > 0 ? `${categoryDistributionData.length} categories` : 'No data yet'}
                      </span>
                    </div>
                    {categoryDistributionData.length === 0 ? (
                      <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">
                        Once you categorize inventory items, you will see how stock is distributed across categories.
                      </p>
                    ) : (
                      <div className="h-56 w-full flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryDistributionData}
                              dataKey="quantity"
                              nameKey="category"
                              cx="50%"
                              cy="50%"
                              outerRadius={70}
                              innerRadius={40}
                              paddingAngle={3}
                            >
                              {categoryDistributionData.map((entry: any, index: number) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={["#4F46E5", "#22C55E", "#F97316", "#EC4899", "#06B6D4"][index % 5]}
                                />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Inventory Trend (Quantity Over Time) */}
                <div className="bg-white dark:bg-[#1C2431] p-5 md:p-6 rounded-2xl shadow-sm dark:shadow-none border border-transparent dark:border-surface-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Inventory Trend</h3>
                        <span className="text-xs text-text-light-tertiary dark:text-gray-500">
                          {inventoryTrendData.length > 0 ? `${inventoryTrendData.length} periods` : 'No data yet'}
                        </span>
                    </div>
                    {inventoryTrendData.length === 0 ? (
                      <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">
                        As you add and update items over time, this chart will show how total stock quantity evolves.
                      </p>
                    ) : (
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={inventoryTrendData}>
                            <defs>
                              <linearGradient id="invTrend" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4} />
                                <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7EE" opacity={0.2} />
                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#9CA3B5', fontSize: 11 }}
                              dy={10}
                            />
                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{ fill: '#9CA3B5', fontSize: 11 }}
                              width={40}
                            />
                            <Tooltip
                              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                              contentStyle={{
                                borderRadius: '12px',
                                border: 'none',
                                backgroundColor: '#1e293b',
                                color: '#fff',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                              }}
                              labelFormatter={(label: string) => `Period: ${label}`}
                              formatter={(value: any) => [`${value} units`, 'Total Qty']}
                            />
                            <Area
                              type="monotone"
                              dataKey="totalQty"
                              stroke="#22C55E"
                              strokeWidth={2}
                              fillOpacity={1}
                              fill="url(#invTrend)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                </div>

                {/* 5. Popular Products Table (live data) */}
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
                    {popularLoading && (
                      <div className="py-6 text-sm text-text-light-muted dark:text-text-dark-muted">Loading popular products...</div>
                    )}
                    {!popularLoading && popularError && (
                      <div className="mb-3 text-xs text-error-600 dark:text-error-400">{popularError}</div>
                    )}
                    {!popularLoading && !popularError && popularProducts.length === 0 && (
                      <div className="py-6 text-sm text-text-light-muted dark:text-text-dark-muted">No popular products yet.</div>
                    )}
                    {!popularLoading && !popularError && popularProducts.length > 0 && (
                      <div className="overflow-x-auto -mx-5 md:-mx-6 px-5 md:px-6">
                        <table className="min-w-[400px] w-full">
                            <thead>
                                <tr className="border-b border-surface-100 dark:border-surface-700">
                                    <th className="text-left py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Product Name</th>
                                    <th className="text-right py-3 text-xs font-semibold text-text-light-tertiary dark:text-gray-500 uppercase tracking-wider">Orders</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                                {popularProducts.map((item, idx) => (
                                    <tr key={idx} className="group hover:bg-surface-50 dark:hover:bg-surface-800/50 transition duration-150">
                                        <td className="py-3">
                                            <div className="flex items-center">
                                                <div className="h-9 w-9 rounded-xl bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-lg mr-3 shadow-inner flex-shrink-0">
                                                    {['🧱', '🔩', '🔨', '🏗️'][idx % 4]}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-text-light-primary dark:text-white group-hover:text-primary-500 transition">{item.name}</p>
                                                    <p className="text-xs text-text-light-muted dark:text-gray-500">Top selling item</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 text-right text-sm font-bold text-text-light-primary dark:text-white">{item.count}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                      </div>
                    )}
                </div>
            </div>
        </div>

        {/* === RIGHT COLUMN: WIDGETS === */}
        {/* On Mobile/Tablet: Stacks below main content. On Desktop: Fixed width sidebar */}
        <div className="w-full lg:w-80 bg-white dark:bg-[#1C2431] border-t lg:border-t-0 lg:border-l border-transparent dark:border-surface-700 p-4 md:p-6 flex flex-col gap-6 shrink-0">
             
             {/* Quick Stats - live data */}
             <div className="bg-[#F4F6FA] dark:bg-[#0D1117] rounded-2xl p-4">
                 <h4 className="text-sm font-bold text-text-light-primary dark:text-white mb-4">Quick Stats</h4>
                 {quickStatsLoading && (
                   <p className="text-xs text-text-light-muted dark:text-text-dark-muted">Loading quick stats...</p>
                 )}
                 {!quickStatsLoading && quickStatsError && (
                   <p className="text-xs text-error-600 dark:text-error-400">{quickStatsError}</p>
                 )}
                 {!quickStatsLoading && !quickStatsError && !quickStats && (
                   <p className="text-xs text-text-light-muted dark:text-text-dark-muted">No stats available yet.</p>
                 )}
                 {!quickStatsLoading && !quickStatsError && quickStats && (
                   <div className="grid grid-cols-2 gap-3">
                     <div className="bg-white dark:bg-[#1C2431] p-3 rounded-xl shadow-sm text-center">
                         <ShoppingBag size={20} className="mx-auto text-primary-500 mb-1" />
                         <p className="text-lg font-bold text-text-light-primary dark:text-white">{quickStats.totalProducts}</p>
                         <p className="text-[10px] text-text-light-muted uppercase font-semibold">Products</p>
                     </div>
                     <div className="bg-white dark:bg-[#1C2431] p-3 rounded-xl shadow-sm text-center">
                         <User size={20} className="mx-auto text-secondary-500 mb-1" />
                         <p className="text-lg font-bold text-text-light-primary dark:text-white">{quickStats.totalUsers}</p>
                         <p className="text-[10px] text-text-light-muted uppercase font-semibold">Users</p>
                     </div>
                   </div>
                 )}
             </div>

             {/* Recent Inventory Activity - backed by MongoDB */}
             <div className="flex-1">
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-text-light-primary dark:text-white">Recent Activity</h4>
                    <button className="text-xs text-primary-500 hover:underline">See All</button>
                 </div>
                 <div className="space-y-3">
                     {recentActivity.length === 0 && (
                       <p className="text-xs text-text-light-muted dark:text-gray-500">
                         No inventory activity yet.
                       </p>
                     )}
                     {recentActivity.map((act) => (
                         <div key={act.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition cursor-pointer border border-transparent hover:border-surface-200 dark:hover:border-surface-700">
                             <div className="flex items-center gap-3">
                                 <div className="h-8 w-8 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center text-text-light-secondary dark:text-gray-400 text-xs font-bold flex-shrink-0">
                                     INV
                                 </div>
                                 <div className="min-w-0">
                                     <p className="text-sm font-semibold text-text-light-primary dark:text-white truncate">{act.message}</p>
                                     <p className="text-xs text-text-light-muted dark:text-gray-500 truncate">{new Date(act.timestamp).toLocaleString()}</p>
                                 </div>
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
        </div>
    </div>
  );
};
