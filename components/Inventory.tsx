
import React, { useEffect, useState, useCallback } from 'react';
import { generateResponse } from '../services/geminiService';
import { InvoiceData } from '../types';
import { Package, ArrowUpRight, ArrowDownRight, RefreshCw, Loader2, Search, Filter, ChevronDown, Check, Zap, Plus, Edit2, Trash2, Save, X, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StockItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastUpdated: string;
}

type FilterStatus = 'All' | 'Low Stock' | 'Out of Stock' | 'In Stock';

interface InventoryProps {
  pendingInvoices?: InvoiceData[];
  onSyncComplete?: () => void;
  userId?: string;
}

export const Inventory: React.FC<InventoryProps> = ({ pendingInvoices = [], onSyncComplete, userId }) => {
  const [inventory, setInventory] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const apiBase = 'http://localhost:5000';
  const isDemoUser = userId === 'demo_user_001';
  
  // Filter & Search State
  const [filter, setFilter] = useState<FilterStatus>('All');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Bulk Edit & Add State
  const [isEditMode, setIsEditMode] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItems, setNewItems] = useState<Partial<StockItem>[]>([
    { id: Date.now().toString(), name: '', category: '', quantity: 0, unit: 'pcs', status: 'In Stock', lastUpdated: 'Just Added' }
  ]);
  const [saving, setSaving] = useState(false);
  const [editedItems, setEditedItems] = useState<Set<string>>(new Set());

  // Demo data ONLY for demo users
  const demoInventoryData: StockItem[] = [
    {
      id: 'demo-1',
      name: 'Cement 53 Grade',
      category: 'Raw Materials',
      quantity: 450,
      unit: 'bags',
      status: 'In Stock',
      lastUpdated: '2 days ago'
    },
    {
      id: 'demo-2',
      name: 'Steel Rods 12mm',
      category: 'Raw Materials',
      quantity: 20,
      unit: 'tons',
      status: 'Low Stock',
      lastUpdated: '3 days ago'
    },
    {
      id: 'demo-3',
      name: 'TMT Bars 16mm',
      category: 'Construction Materials',
      quantity: 30,
      unit: 'tons',
      status: 'In Stock',
      lastUpdated: '1 week ago'
    },
    {
      id: 'demo-4',
      name: 'Red Bricks',
      category: 'Masonry',
      quantity: 8500,
      unit: 'pcs',
      status: 'Low Stock',
      lastUpdated: '5 days ago'
    },
    {
      id: 'demo-5',
      name: 'Wire Mesh 10x10',
      category: 'Construction Materials',
      quantity: 180,
      unit: 'sheets',
      status: 'In Stock',
      lastUpdated: '1 week ago'
    },
    {
      id: 'demo-6',
      name: 'Power Tools Set',
      category: 'Tools',
      quantity: 5,
      unit: 'sets',
      status: 'In Stock',
      lastUpdated: '2 weeks ago'
    },
    {
      id: 'demo-7',
      name: 'Safety Equipment',
      category: 'Safety',
      quantity: 35,
      unit: 'sets',
      status: 'Low Stock',
      lastUpdated: '4 days ago'
    },
    {
      id: 'demo-8',
      name: 'Paint (White)',
      category: 'Finishing',
      quantity: 0,
      unit: 'liters',
      status: 'Out of Stock',
      lastUpdated: '1 day ago'
    }
  ];

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    
    // For static webpage or new users (no userId), show empty state
    if (!userId) {
      setInventory([]);
      setLoading(false);
      return;
    }
    
    try {
      // Fetch real inventory from database
      const response = await fetch(`${apiBase}/api/inventory?userId=${userId}`);
      
      if (response.ok) {
        const data = await response.json();
        // Transform database format to component format
        const items: StockItem[] = data.map((item: any) => ({
          id: item._id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
          status: item.status,
          lastUpdated: item.lastUpdated
        }));
        
        // Check if user has any inventory
        if (items.length > 0) {
          // Returning user with data
          setInventory(items);
        } else if (isDemoUser) {
          // Demo user - load demo data
          setInventory(demoInventoryData);
        } else {
          // New user with no inventory - show empty state
          setInventory([]);
        }
      } else {
        // If API call fails
        if (isDemoUser) {
          // Demo user - load demo data
          setInventory(demoInventoryData);
        } else {
          // Real user - show empty state (no fallback to demo data)
          setInventory([]);
        }
      }
      
      // Notify parent that sync is done so it can clear pending list
      if (pendingInvoices.length > 0 && onSyncComplete) {
        onSyncComplete();
      }

    } catch (e) {
      console.error(e);
      // On error: demo users get demo data, real users get empty state
      if (isDemoUser) {
        setInventory(demoInventoryData);
      } else {
        setInventory([]);
      }
    } finally {
      setLoading(false);
    }
  }, [userId, isDemoUser, pendingInvoices, onSyncComplete]);

  useEffect(() => {
    fetchInventory();
  }, []); // Only run once on mount, let manual sync handle updates

  const handleSync = () => {
    fetchInventory();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock': return 'bg-success-100 text-success-700 dark:bg-success-500/10 dark:text-success-dark500 border-success-200 dark:border-success-500/20';
      case 'Low Stock': return 'bg-warning-100 text-warning-700 dark:bg-warning-500/10 dark:text-warning-dark500 border-warning-200 dark:border-warning-500/20';
      case 'Out of Stock': return 'bg-error-100 text-error-700 dark:bg-error-500/10 dark:text-error-dark500 border-error-200 dark:border-error-500/20';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // --- Bulk Edit Handlers ---
  const handleEditChange = (id: string, field: keyof StockItem, value: any) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, [field]: value, lastUpdated: 'Modified' } : item));
    setEditedItems(prev => new Set(prev).add(id));
  };

  const handleDeleteItem = async (id: string) => {
    if (!userId) return;
    
    try {
      const response = await fetch(`${apiBase}/api/inventory/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setInventory(prev => prev.filter(item => item.id !== id));
        // Trigger dashboard refresh after deletion
        window.dispatchEvent(new Event('inventory-updated'));
      } else {
        console.error('Failed to delete item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  // --- Add Item Handlers ---
  const handleAddNewItemRow = () => {
    setNewItems([...newItems, { id: Date.now().toString() + Math.random(), name: '', category: '', quantity: 0, unit: 'pcs', status: 'In Stock', lastUpdated: 'Just Added' }]);
  };

  const handleRemoveNewItemRow = (index: number) => {
    const updated = [...newItems];
    updated.splice(index, 1);
    setNewItems(updated);
  };

  const handleNewItemInput = (index: number, field: keyof StockItem, value: any) => {
    const updated = [...newItems];
    updated[index] = { ...updated[index], [field]: value };
    setNewItems(updated);
  };

  const handleSaveNewItems = async () => {
    if (!userId) return;
    
    // Basic validation
    const validItems = newItems.filter(i => i.name && i.name.trim() !== '');
    if (validItems.length === 0) return;
    
    setSaving(true);
    try {
      const itemsToCreate = validItems.map(item => ({
        name: item.name,
        category: item.category || 'General',
        quantity: item.quantity || 0,
        unit: item.unit || 'pcs',
        status: item.status || 'In Stock',
        lastUpdated: 'Just Added'
      }));
      
      const response = await fetch(`${apiBase}/api/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          items: itemsToCreate,
          isDemo: isDemoUser
        })
      });
      
      if (response.ok) {
        const createdItems = await response.json();
        // Transform to component format
        const newStockItems: StockItem[] = createdItems.map((item: any) => ({
          id: item._id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
          status: item.status,
          lastUpdated: item.lastUpdated
        }));
        
        setInventory(prev => [...newStockItems, ...prev]);
        setIsAddModalOpen(false);
        setNewItems([{ id: Date.now().toString(), name: '', category: '', quantity: 0, unit: 'pcs', status: 'In Stock', lastUpdated: 'Just Added' }]);
        
        // Trigger dashboard refresh after adding items
        window.dispatchEvent(new Event('inventory-updated'));
      } else {
        const errorData = await response.json();
        console.error('❌ Failed to create items');
        console.error('❌ Error response:', errorData);
        alert(`Failed to create items: ${errorData.message}`);
      }
    } catch (error) {
      console.error('❌ Error creating items:', error);
      alert(`Error creating items: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  // --- Save Edited Items to MongoDB ---
  const handleSaveEdits = async () => {
    if (!userId || editedItems.size === 0) return;
    
    setSaving(true);
    try {
      const itemsToUpdate = inventory
        .filter(item => editedItems.has(item.id))
        .map(item => ({
          id: item.id,
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
          status: item.status
        }));
      
      const response = await fetch(`${apiBase}/api/inventory/bulk`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          items: itemsToUpdate
        })
      });
      
      if (response.ok) {
        setEditedItems(new Set());
        // Trigger dashboard refresh after bulk edit
        window.dispatchEvent(new Event('inventory-updated'));
      } else {
        console.error('Failed to save edits');
      }
    } catch (error) {
      console.error('Error saving edits:', error);
    } finally {
      setSaving(false);
    }
  };

  // Filter Logic
  const filteredItems = inventory.filter(item => {
    const matchesFilter = filter === 'All' || item.status === filter;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 md:p-8 max-w-[2000px] mx-auto"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
        <div>
           <h2 className="text-2xl font-bold text-text-light-primary dark:text-white">Inventory Hub</h2>
           <p className="text-text-light-tertiary dark:text-text-dark-tertiary">Real-time stock tracking & management</p>
        </div>
        <div className="flex flex-wrap gap-3 relative">
            <div className="relative">
              <button 
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center px-4 py-2 bg-surface-0 dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-xl text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-50 dark:hover:bg-surface-700 transition"
              >
                  <Filter className="h-4 w-4 mr-2" /> 
                  {filter === 'All' ? 'Filter' : filter}
                  <ChevronDown className="h-4 w-4 ml-2 opacity-50" />
              </button>
              
              <AnimatePresence>
                {showFilterMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-48 bg-white dark:bg-surface-800 rounded-xl shadow-xl border border-surface-200 dark:border-surface-700 z-50 overflow-hidden"
                  >
                    {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((status) => (
                      <button
                        key={status}
                        onClick={() => { setFilter(status as FilterStatus); setShowFilterMenu(false); }}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-surface-50 dark:hover:bg-surface-700 flex items-center justify-between text-text-light-primary dark:text-white"
                      >
                        {status}
                        {filter === status && <Check size={14} className="text-primary-500" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
                onClick={async () => {
                  if (isEditMode && editedItems.size > 0) {
                    // Save all edited items to MongoDB
                    await handleSaveEdits();
                  }
                  setIsEditMode(!isEditMode);
                }}
                disabled={saving}
                className={`flex items-center px-4 py-2 border rounded-xl transition disabled:opacity-70
                    ${isEditMode 
                        ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-600 dark:text-primary-400' 
                        : 'bg-surface-0 dark:bg-surface-800 border-surface-200 dark:border-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-50 dark:hover:bg-surface-700'}`}
            >
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : isEditMode ? <Check className="h-4 w-4 mr-2" /> : <Edit2 className="h-4 w-4 mr-2" />}
                {saving ? 'Saving...' : isEditMode ? 'Done' : 'Edit'}
            </button>

            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center px-4 py-2 bg-secondary-500 hover:bg-secondary-600 text-white rounded-xl shadow-lg shadow-secondary-500/20 transition"
            >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
            </button>

            <button 
              onClick={handleSync}
              disabled={loading}
              className={`flex items-center px-4 py-2 text-white rounded-xl shadow-lg transition disabled:opacity-70 flex-grow lg:flex-grow-0 justify-center
                ${pendingInvoices.length > 0 
                    ? 'bg-gradient-to-r from-warning-500 to-primary-600 shadow-warning-500/30 animate-pulse-slow' 
                    : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/25'}`}
            >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : 
                 pendingInvoices.length > 0 ? <Zap className="h-4 w-4 mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                {pendingInvoices.length > 0 ? `Process (${pendingInvoices.length})` : 'Sync'}
            </button>
        </div>
      </div>
      
      {/* Pending Updates Alert */}
      {pendingInvoices.length > 0 && !loading && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-6 p-4 bg-secondary-50 dark:bg-secondary-500/10 border border-secondary-200 dark:border-secondary-500/20 rounded-xl flex items-center text-secondary-800 dark:text-secondary-300"
          >
              <Zap className="h-5 w-5 mr-3 flex-shrink-0" />
              <p className="text-sm">
                  You have <strong>{pendingInvoices.length} saved invoice(s)</strong> waiting to be processed. Click <strong>Process</strong> to adjust stock levels.
              </p>
          </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
          <div className="bg-success-50 dark:bg-surface-800 p-6 rounded-2xl border border-success-100 dark:border-surface-700 flex items-start relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 bg-success-500/10 rounded-bl-full"></div>
             <div className="bg-success-100 dark:bg-success-500/20 p-3 rounded-xl mr-4 text-success-600 dark:text-success-dark500">
                 <ArrowUpRight className="h-6 w-6" />
             </div>
             <div>
                 <p className="font-bold text-text-light-primary dark:text-white text-lg">Recent Arrivals</p>
                 <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mt-1">Cement (200 bags) added yesterday</p>
             </div>
          </div>
          <div className="bg-primary-50 dark:bg-surface-800 p-6 rounded-2xl border border-primary-100 dark:border-surface-700 flex items-start relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 bg-primary-500/10 rounded-bl-full"></div>
             <div className="bg-primary-100 dark:bg-primary-500/20 p-3 rounded-xl mr-4 text-primary-600 dark:text-primary-400">
                 <ArrowDownRight className="h-6 w-6" />
             </div>
             <div>
                 <p className="font-bold text-text-light-primary dark:text-white text-lg">Fast Moving</p>
                 <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mt-1">Steel Rods consumption up 20%</p>
             </div>
          </div>
          <div className="bg-warning-50 dark:bg-surface-800 p-6 rounded-2xl border border-warning-100 dark:border-surface-700 flex items-start relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 bg-warning-500/10 rounded-bl-full"></div>
             <div className="bg-warning-100 dark:bg-warning-500/20 p-3 rounded-xl mr-4 text-warning-600 dark:text-warning-dark500">
                 <Package className="h-6 w-6" />
             </div>
             <div>
                 <p className="font-bold text-text-light-primary dark:text-white text-lg">Total Valuation</p>
                 <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mt-1">₹12.5 Lakhs in current stock</p>
             </div>
          </div>
      </div>

      <div className="bg-surface-0 dark:bg-surface-800 rounded-2xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden min-h-[400px]">
        
        {/* Search Bar */}
        <div className="p-4 border-b border-surface-200 dark:border-surface-700 flex">
            <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-3 h-5 w-5 text-text-light-muted dark:text-text-dark-muted" />
                <input 
                    type="text" 
                    placeholder="Search items by name, category or ID..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-text-light-primary dark:text-white"
                />
            </div>
        </div>

        {loading ? (
             <div className="h-96 flex flex-col items-center justify-center text-center p-4">
                 <Loader2 className="animate-spin h-10 w-10 text-primary-500 mb-4" />
                 <p className="text-text-light-muted dark:text-text-dark-muted">
                    {pendingInvoices.length > 0 ? 'Analyzing invoices and updating stock...' : 'Syncing inventory with warehouse...'}
                 </p>
             </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-surface-200 dark:divide-surface-700 whitespace-nowrap">
            <thead className="bg-surface-50 dark:bg-surface-700/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Stock Level</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Last Update</th>
                {isEditMode && <th className="px-6 py-4 text-right text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-100 dark:divide-surface-700 bg-surface-0 dark:bg-surface-800">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-surface-50 dark:hover:bg-surface-700/30 transition duration-150">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary-100 dark:bg-primary-500/20 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400">
                        <Package className="h-5 w-5" />
                      </div>
                      <div className="ml-4">
                        {isEditMode ? (
                            <input 
                                type="text"
                                value={item.name}
                                onChange={(e) => handleEditChange(item.id, 'name', e.target.value)}
                                className="text-sm font-semibold bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1 w-full min-w-[150px] text-text-light-primary dark:text-white"
                            />
                        ) : (
                            <>
                                <div className="text-sm font-semibold text-text-light-primary dark:text-white">{item.name}</div>
                                <div className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary">ID: {item.id}</div>
                            </>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-light-secondary dark:text-text-dark-secondary">
                      {isEditMode ? (
                           <input 
                                type="text"
                                value={item.category}
                                onChange={(e) => handleEditChange(item.id, 'category', e.target.value)}
                                className="bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1 w-full min-w-[120px]"
                            />
                      ) : item.category}
                  </td>
                  <td className="px-6 py-4">
                    {isEditMode ? (
                        <div className="flex items-center gap-2">
                             <input 
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleEditChange(item.id, 'quantity', parseInt(e.target.value))}
                                className="w-20 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1"
                            />
                            <input 
                                type="text"
                                value={item.unit}
                                onChange={(e) => handleEditChange(item.id, 'unit', e.target.value)}
                                className="w-16 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1"
                            />
                        </div>
                    ) : (
                        <div className="text-sm text-text-light-primary dark:text-white font-bold">{item.quantity} <span className="text-text-light-tertiary dark:text-text-dark-tertiary font-normal text-xs ml-1">{item.unit}</span></div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {isEditMode ? (
                         <select 
                            value={item.status}
                            onChange={(e) => handleEditChange(item.id, 'status', e.target.value)}
                            className="bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded px-2 py-1 text-sm min-w-[120px]"
                         >
                             <option value="In Stock">In Stock</option>
                             <option value="Low Stock">Low Stock</option>
                             <option value="Out of Stock">Out of Stock</option>
                         </select>
                    ) : (
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(item.status)}`}>
                        {item.status}
                        </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-light-muted dark:text-text-dark-muted">
                    {item.lastUpdated}
                    {item.lastUpdated === 'Just Updated' && !isEditMode && <span className="ml-2 inline-block w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>}
                  </td>
                  {isEditMode && (
                      <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-error-500 hover:text-error-700 dark:text-error-400 dark:hover:text-error-300 p-2 rounded-lg hover:bg-error-50 dark:hover:bg-error-500/10 transition"
                          >
                              <Trash2 size={18} />
                          </button>
                      </td>
                  )}
                </tr>
              ))) : (
                  <tr>
                      <td colSpan={isEditMode ? 6 : 5} className="px-6 py-12 text-center text-text-light-muted dark:text-text-dark-muted">
                          <Package className="h-12 w-12 mx-auto mb-3 opacity-20" />
                          <p>No items found matching "{filter === 'All' ? searchQuery : filter}"</p>
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            >
                <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-surface-0 dark:bg-surface-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-surface-200 dark:border-surface-700 max-h-[90vh] flex flex-col"
                >
                    <div className="p-4 md:p-6 border-b border-surface-200 dark:border-surface-700 flex justify-between items-center">
                        <h3 className="text-lg md:text-xl font-bold text-text-light-primary dark:text-white">Add New Inventory Items</h3>
                        <button onClick={() => setIsAddModalOpen(false)} className="text-text-light-secondary dark:text-text-dark-secondary hover:text-error-500"><X /></button>
                    </div>
                    
                    <div className="p-4 md:p-6 overflow-y-auto flex-1 custom-scrollbar">
                        <div className="overflow-x-auto">
                            <table className="min-w-[600px] w-full">
                                <thead>
                                    <tr className="text-left text-sm font-semibold text-text-light-tertiary dark:text-text-dark-tertiary">
                                        <th className="pb-4">Product Name</th>
                                        <th className="pb-4">Category</th>
                                        <th className="pb-4 w-24">Qty</th>
                                        <th className="pb-4 w-24">Unit</th>
                                        <th className="pb-4 w-32">Status</th>
                                        <th className="pb-4 w-10"></th>
                                    </tr>
                                </thead>
                                <tbody className="space-y-4">
                                    {newItems.map((item, index) => (
                                        <tr key={index} className="group">
                                            <td className="pr-4 pb-4">
                                                <input 
                                                    type="text"
                                                    placeholder="Item Name"
                                                    value={item.name}
                                                    onChange={(e) => handleNewItemInput(index, 'name', e.target.value)}
                                                    className="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 transition text-text-light-primary dark:text-white"
                                                />
                                            </td>
                                            <td className="pr-4 pb-4">
                                                <input 
                                                    type="text"
                                                    placeholder="Category"
                                                    value={item.category}
                                                    onChange={(e) => handleNewItemInput(index, 'category', e.target.value)}
                                                    className="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 transition text-text-light-primary dark:text-white"
                                                />
                                            </td>
                                            <td className="pr-4 pb-4">
                                                <input 
                                                    type="number"
                                                    placeholder="0"
                                                    value={item.quantity}
                                                    onChange={(e) => handleNewItemInput(index, 'quantity', parseFloat(e.target.value))}
                                                    className="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 transition text-text-light-primary dark:text-white"
                                                />
                                            </td>
                                            <td className="pr-4 pb-4">
                                                <input 
                                                    type="text"
                                                    placeholder="Unit"
                                                    value={item.unit}
                                                    onChange={(e) => handleNewItemInput(index, 'unit', e.target.value)}
                                                    className="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 transition text-text-light-primary dark:text-white"
                                                />
                                            </td>
                                            <td className="pr-4 pb-4">
                                                <select 
                                                    value={item.status}
                                                    onChange={(e) => handleNewItemInput(index, 'status', e.target.value)}
                                                    className="w-full bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500 transition text-text-light-primary dark:text-white"
                                                >
                                                    <option value="In Stock">In Stock</option>
                                                    <option value="Low Stock">Low Stock</option>
                                                    <option value="Out of Stock">Out of Stock</option>
                                                </select>
                                            </td>
                                            <td className="pb-4 text-right">
                                                <button onClick={() => handleRemoveNewItemRow(index)} className="text-text-light-muted hover:text-error-500 transition"><X size={20}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button 
                            onClick={handleAddNewItemRow}
                            className="mt-2 text-primary-500 hover:text-primary-600 font-medium flex items-center"
                        >
                            <Plus size={18} className="mr-1" /> Add Another Row
                        </button>
                    </div>

                    <div className="p-4 md:p-6 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900/50 flex justify-end gap-3">
                        <button 
                            onClick={() => setIsAddModalOpen(false)}
                            className="px-5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-100 dark:hover:bg-surface-700 transition"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleSaveNewItems}
                            disabled={saving}
                            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium shadow-lg shadow-primary-500/20 transition flex items-center disabled:opacity-70"
                        >
                            {saving ? <Loader2 size={18} className="mr-2 animate-spin" /> : <Save size={18} className="mr-2" />}
                            {saving ? 'Saving...' : 'Save Items'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
