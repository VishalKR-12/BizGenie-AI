
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { InvoiceUpload } from './components/InvoiceUpload';
import { InvoicesList } from './components/InvoicesList';
import { Inventory } from './components/Inventory';
import { Insights } from './components/Insights';
import { InvoiceGenerator } from './components/InvoiceGenerator';
import { Profile } from './components/Profile';
import { Settings } from './components/Settings';
import { ViewState, Theme, InvoiceData, VendorProfile } from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>(''); // Capture email for profile
  
  // Theme State
  const [theme, setTheme] = useState<Theme>('light');

  // Shared State
  const [pendingInvoices, setPendingInvoices] = useState<InvoiceData[]>([]);
  const [vendorProfile, setVendorProfile] = useState<VendorProfile | null>(null);

  useEffect(() => {
    // Check local storage or system preference for Theme
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Remove localStorage check for profile - now fetched from MongoDB
  // Commented out to avoid conflicts with backend data
  // useEffect(() => {
  //   if (userId) {
  //     const savedProfile = localStorage.getItem(`vendor_profile_${userId}`);
  //     if (savedProfile) {
  //       setVendorProfile(JSON.parse(savedProfile));
  //     } else {
  //       setVendorProfile(null);
  //       setCurrentView(ViewState.PROFILE);
  //     }
  //   }
  // }, [userId]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const handleLogin = ({ userId, email }: { userId: string; email: string }) => {
    setUserId(userId);
    setUserEmail(email);
    setIsAuthenticated(true);
    // Fetch business profile from backend
    fetchBusinessProfile(userId);
  };

  const fetchBusinessProfile = async (userId: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/auth/profile/${userId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.businessProfile && data.businessProfile.name) {
          setVendorProfile(data.businessProfile);
        } else {
          // Check if profile exists in localStorage
          const savedProfile = localStorage.getItem(`vendor_profile_${userId}`);
          if (savedProfile) {
            setVendorProfile(JSON.parse(savedProfile));
          } else {
            // No profile yet, force onboarding
            setVendorProfile(null);
            setCurrentView(ViewState.PROFILE);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching business profile:', error);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserId(null);
    setCurrentView(ViewState.LOGIN);
    setPendingInvoices([]);
    setVendorProfile(null);
  };

  const handleSaveInvoice = (invoice: InvoiceData) => {
    setPendingInvoices(prev => [...prev, invoice]);
  };

  const handleSyncComplete = () => {
    setPendingInvoices([]);
  };

  const handleSaveProfile = async (profile: VendorProfile) => {
    setVendorProfile(profile);
    
    // Save to MongoDB
    if (userId) {
      try {
        const response = await fetch(`http://localhost:5000/api/auth/profile/${userId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessProfile: profile })
        });
        
        if (response.ok) {
          console.log('✅ Business profile saved to MongoDB');
          // Also keep in localStorage as backup
          localStorage.setItem(`vendor_profile_${userId}`, JSON.stringify(profile));
        } else {
          console.error('❌ Failed to save business profile');
        }
      } catch (error) {
        console.error('❌ Error saving business profile:', error);
      }
    }
    
    // If we were forced to profile page during onboarding, go to dashboard now
    if (currentView === ViewState.PROFILE && !vendorProfile) {
        setCurrentView(ViewState.DASHBOARD);
    }
  };

  // Simplified authentication - bypass JWT/oauth entirely
  if (!isAuthenticated) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
         <Auth 
            onLogin={handleLogin} 
            onSignup={() => {}} 
            theme={theme}
            toggleTheme={toggleTheme}
         />
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            onNavigate={setCurrentView} 
            userName={vendorProfile?.name} 
            userEmail={userEmail} 
            userLogo={vendorProfile?.logoUrl}
            userId={userId || undefined}
          />
        );
      case ViewState.INVOICE:
        return (
          <InvoiceUpload 
            onSave={handleSaveInvoice} 
            userId={userId || undefined}
            // Navigate to invoices list after bulk save
            onBulkSaveComplete={() => setCurrentView(ViewState.INVOICES)}
          />
        );
      case ViewState.INVOICES:
        return userId ? <InvoicesList userId={userId} /> : null;
      case ViewState.GENERATOR:
        return <InvoiceGenerator vendorProfile={vendorProfile} />;
      case ViewState.INVENTORY:
        return <Inventory pendingInvoices={pendingInvoices} onSyncComplete={handleSyncComplete} userId={userId || undefined} />;
      case ViewState.INSIGHTS:
        return <Insights />;
      case ViewState.PROFILE:
        // Standalone profile edit view
        return (
          <Profile 
            initialData={vendorProfile} 
            onSave={handleSaveProfile} 
            userEmail={userEmail} 
          />
        );
      case ViewState.SETTINGS:
        // New combined Settings view
        return (
          <Settings 
            vendorProfile={vendorProfile}
            onSaveProfile={handleSaveProfile}
            userEmail={userEmail}
            theme={theme}
            toggleTheme={toggleTheme}
            onLogout={handleLogout}
          />
        );
      default:
        return (
          <Dashboard 
            onNavigate={setCurrentView} 
            userName={vendorProfile?.name} 
            userEmail={userEmail} 
            userLogo={vendorProfile?.logoUrl}
            userId={userId || undefined}
          />
        );
    }
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
       <Layout 
         currentView={currentView} 
         setView={setCurrentView} 
         onLogout={handleLogout}
         theme={theme}
         toggleTheme={toggleTheme}
       >
         {renderContent()}
       </Layout>
    </div>
  );
}
