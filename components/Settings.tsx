
import React from 'react';
import { Profile } from './Profile';
import { VendorProfile, Theme } from '../types';
import { Moon, Sun, LogOut, Settings as SettingsIcon, Shield } from 'lucide-react';

interface SettingsProps {
    vendorProfile: VendorProfile | null;
    onSaveProfile: (profile: VendorProfile) => void;
    userEmail: string;
    theme: Theme;
    toggleTheme: () => void;
    onLogout: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
    vendorProfile, 
    onSaveProfile, 
    userEmail, 
    theme, 
    toggleTheme, 
    onLogout 
}) => {
    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto h-full overflow-y-auto">
            <div className="mb-6 md:mb-8 flex items-center gap-3">
                <div className="p-3 bg-surface-100 dark:bg-surface-800 rounded-2xl">
                    <SettingsIcon className="h-6 w-6 md:h-8 md:w-8 text-text-light-primary dark:text-white" />
                </div>
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-text-light-primary dark:text-white">
                        Settings
                    </h2>
                    <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">
                        Manage your account, appearance, and business details.
                    </p>
                </div>
            </div>

            <div className="space-y-8">
                {/* 1. Appearance Section */}
                <section className="bg-surface-0 dark:bg-surface-800 p-6 rounded-3xl border border-surface-200 dark:border-surface-700 shadow-sm">
                    <h3 className="text-lg font-bold text-text-light-primary dark:text-white mb-4 flex items-center gap-2">
                        Appearance
                    </h3>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-text-light-primary dark:text-white">Theme Mode</p>
                            <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">Switch between light and dark themes</p>
                        </div>
                        <button 
                            onClick={toggleTheme}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-100 dark:bg-surface-700 hover:bg-surface-200 dark:hover:bg-surface-600 transition border border-surface-200 dark:border-surface-600"
                        >
                            {theme === 'light' ? <Moon size={18} className="text-primary-600" /> : <Sun size={18} className="text-warning-500" />}
                            <span className="text-sm font-medium text-text-light-primary dark:text-white">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                        </button>
                    </div>
                </section>

                {/* 2. Business Profile Section (Reuse existing component) */}
                <section>
                    <h3 className="text-lg font-bold text-text-light-primary dark:text-white mb-4 ml-1 flex items-center gap-2">
                         Business Details
                    </h3>
                    <Profile 
                        initialData={vendorProfile} 
                        onSave={onSaveProfile} 
                        userEmail={userEmail}
                        embedded={true} 
                    />
                </section>

                {/* 3. Account Actions */}
                <section className="bg-error-50 dark:bg-error-900/10 p-6 rounded-3xl border border-error-100 dark:border-error-500/20">
                     <h3 className="text-lg font-bold text-error-700 dark:text-error-500 mb-4 flex items-center gap-2">
                        <Shield size={20} /> Account Actions
                    </h3>
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div>
                            <p className="font-medium text-text-light-primary dark:text-white">Sign Out</p>
                            <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">Securely log out of your session on this device.</p>
                        </div>
                        <button 
                            onClick={onLogout}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-error-500 hover:bg-error-600 text-white font-bold shadow-lg shadow-error-500/20 transition"
                        >
                            <LogOut size={18} /> Sign Out
                        </button>
                    </div>
                </section>
                
                <div className="h-10"></div> {/* Spacer */}
            </div>
        </div>
    );
};
