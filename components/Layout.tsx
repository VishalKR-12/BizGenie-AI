
import React from 'react';
import { ViewState, Theme } from '../types';
import { LayoutDashboard, FileText, Package, Lightbulb, LogOut, Menu, X, Moon, Sun, PenTool, UserCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BizGenieLogo } from './Logo';
import { Chatbot } from './Chatbot';

interface LayoutProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  children: React.ReactNode;
  theme: Theme;
  toggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, setView, onLogout, children, theme, toggleTheme }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Close mobile menu when view changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentView]);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => {
    const isActive = currentView === view;
    return (
      <motion.button
        whileHover={{ scale: 1.02, x: 5 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setView(view)}
        className={`w-full flex items-center px-4 py-3 mb-2 rounded-xl transition-all duration-200 group relative overflow-hidden
          ${isActive 
            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30' 
            : 'text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-100 dark:hover:bg-surface-700'}`}
      >
        <Icon className={`h-5 w-5 mr-3 relative z-10 ${isActive ? 'text-white' : 'text-text-light-muted dark:text-text-dark-muted group-hover:text-primary-500 transition-colors'}`} />
        <span className="relative z-10 font-medium text-sm">{label}</span>
        
        {/* Active Glow Effect for Dark Mode */}
        {isActive && theme === 'dark' && (
           <div className="absolute inset-0 bg-primary-500/20 blur-md rounded-xl"></div>
        )}
      </motion.button>
    );
  };

  return (
    <div className="flex h-screen bg-surface-50 dark:bg-surface-900 transition-colors duration-300 overflow-hidden font-sans">
      
      {/* Sidebar for Desktop (md+) */}
      <motion.div 
        initial={false}
        className="hidden md:flex flex-col w-64 lg:w-72 bg-surface-0 dark:bg-surface-800 border-r border-surface-200 dark:border-surface-600 z-20 shadow-xl print:hidden shrink-0"
      >
        <div className="p-6 lg:p-8 border-b border-surface-100 dark:border-surface-700">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-primary-50 dark:bg-surface-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/10 shrink-0">
              <BizGenieLogo className="h-12 w-12" />
            </div>
            <div className="min-w-0">
               <h1 className="text-xl font-bold text-text-light-primary dark:text-white tracking-tight truncate">BizGenie<span className="text-primary-500">.AI</span></h1>
               <p className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary truncate">Enterprise Automation</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 lg:p-6 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="px-4 text-[10px] lg:text-xs font-semibold text-text-light-muted dark:text-text-dark-muted uppercase tracking-wider mb-2 mt-2">Platform</p>
          <NavItem view={ViewState.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
          <NavItem view={ViewState.INVENTORY} icon={Package} label="Inventory Hub" />
          <NavItem view={ViewState.INVOICE} icon={FileText} label="Invoice Extractor" />
          <NavItem view={ViewState.INVOICES} icon={FileText} label="Invoices" />
          <NavItem view={ViewState.GENERATOR} icon={PenTool} label="Invoice Generator" />
          <NavItem view={ViewState.INSIGHTS} icon={Lightbulb} label="AI Intelligence" />
          
          <div className="mt-6 lg:mt-8"></div>
          <p className="px-4 text-[10px] lg:text-xs font-semibold text-text-light-muted dark:text-text-dark-muted uppercase tracking-wider mb-2">Settings</p>
          <NavItem view={ViewState.PROFILE} icon={UserCircle} label="Business Profile" />
        </nav>

        <div className="p-4 lg:p-6 border-t border-surface-100 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-900/30">
          <div className="flex items-center justify-between mb-4 px-2">
            <span className="text-xs font-medium text-text-light-tertiary dark:text-text-dark-tertiary">Theme Mode</span>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full bg-surface-200 dark:bg-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-300 dark:hover:bg-surface-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-error-700 dark:text-error-dark500 bg-error-500/10 hover:bg-error-500/20 rounded-xl transition border border-error-500/10"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </button>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-96 bg-primary-500/5 dark:bg-primary-500/10 blur-[100px] pointer-events-none print:hidden" />
        
        {/* Mobile Header */}
        <header className="md:hidden bg-surface-0/90 dark:bg-surface-800/90 backdrop-blur-md border-b border-surface-200 dark:border-surface-600 p-4 flex items-center justify-between z-30 sticky top-0 print:hidden h-16">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center">
              <BizGenieLogo className="h-8 w-8" />
            </div>
            <span className="font-bold text-text-light-primary dark:text-white truncate">BizGenie</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-100 dark:hover:bg-surface-700">
               {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-text-light-primary dark:text-white rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700">
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </header>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden absolute inset-0 z-40 bg-surface-0 dark:bg-surface-900 flex flex-col overflow-y-auto"
              style={{ top: '64px' }} // Below header
            >
              <nav className="p-4 space-y-2 flex-1">
                <NavItem view={ViewState.DASHBOARD} icon={LayoutDashboard} label="Dashboard" />
                <NavItem view={ViewState.INVENTORY} icon={Package} label="Inventory Hub" />
                <NavItem view={ViewState.INVOICE} icon={FileText} label="Invoice Extractor" />
                <NavItem view={ViewState.INVOICES} icon={FileText} label="Invoices" />
                <NavItem view={ViewState.GENERATOR} icon={PenTool} label="Invoice Generator" />
                <NavItem view={ViewState.INSIGHTS} icon={Lightbulb} label="AI Intelligence" />
                <NavItem view={ViewState.PROFILE} icon={UserCircle} label="Business Profile" />
                
                <hr className="my-6 border-surface-200 dark:border-surface-700" />
                
                <button onClick={onLogout} className="w-full flex items-center px-4 py-3 text-error-500 bg-error-500/10 rounded-xl font-medium">
                  <LogOut className="h-5 w-5 mr-3" /> Sign Out
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-10 scroll-smooth custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div 
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full w-full max-w-[2560px] mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Floating Chatbot */}
        <div className="print:hidden">
            <Chatbot />
        </div>
      </div>
    </div>
  );
};
