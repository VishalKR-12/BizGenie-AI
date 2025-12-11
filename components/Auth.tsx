
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { generateResponse } from '../services/geminiService';
import { AuthResponse, Theme } from '../types';
import { Mail, Loader2, Key, ArrowRight, ShieldCheck, Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BizGenieLogo } from './Logo';

// --- Typewriter Hook ---
const useTypewriter = (words: string[], speed = 50, pause = 2000) => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [text, setText] = useState("");
  const [cursor, setCursor] = useState(true);

  // Blinking cursor
  useEffect(() => {
    const timer = setInterval(() => setCursor((prev) => !prev), 500);
    return () => clearInterval(timer);
  }, []);

  // Typing logic
  useEffect(() => {
    if (index >= words.length) return; 

    if (subIndex === words[index].length + 1 && !reverse) {
      setTimeout(() => setReverse(true), pause);
      return;
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setText(words[index].substring(0, subIndex));
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, reverse ? speed / 2 : speed);

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, words, speed, pause]);

  return { text, cursor };
};

// Social logins removed (Google/Apple not required)

const FloatingInput = ({ label, type, value, onChange, icon: Icon, required, showPasswordToggle }: any) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type;

    return (
        <div className="relative mb-5 group">
            <div className={`absolute left-4 top-3.5 transition-colors duration-200 ${isFocused || value ? 'text-primary-500' : 'text-text-light-muted dark:text-text-dark-muted'}`}>
                <Icon className="h-5 w-5" />
            </div>
            <input
                type={inputType}
                value={value}
                onChange={onChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className={`peer w-full pl-12 pr-10 py-3.5 bg-surface-50 dark:bg-surface-800 border rounded-xl outline-none transition-all duration-200 text-text-light-primary dark:text-white placeholder-transparent
                    ${isFocused ? 'border-primary-500 ring-4 ring-primary-500/10' : 'border-surface-200 dark:border-surface-600 hover:border-surface-300 dark:hover:border-surface-500'}`}
                placeholder={label}
                required={required}
            />
            <label className={`absolute left-12 transition-all duration-200 pointer-events-none
                ${isFocused || value ? '-top-2.5 text-xs bg-surface-50 dark:bg-surface-800 px-1 text-primary-500 font-medium' : 'top-3.5 text-text-light-muted dark:text-text-dark-muted'}`}>
                {label}
            </label>
            
            {showPasswordToggle && (
                <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-text-light-muted dark:text-text-dark-muted hover:text-text-light-primary dark:hover:text-white transition-colors"
                >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
            )}
        </div>
    );
};

interface AuthProps {
  onLogin: (args: { userId: string; email: string }) => void;
  onSignup: () => void;
  theme: Theme;
  toggleTheme: () => void;
}

const PHRASES = [
  "Modern Businesses",
  "Smarter Operations",
  "Financial & Document Workflows",
  "MSMEs & Growing Enterprises",
  "Compliance & Billing Tasks",
  "Everyday Business Tasks"
];

export const Auth: React.FC<AuthProps> = ({ onLogin, theme, toggleTheme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Typewriter hook
  const { text: typewriterText, cursor } = useTypewriter(PHRASES);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // --- DEMO ACCOUNT BYPASS ---
    if (email === 'demo@gmail.com' && password === 'demo123') {
        setTimeout(async () => {
            const demoUserId = 'demo_user_001';
            
            // Seed demo data if database is available
            try {
                const response = await fetch('http://localhost:5000/api/demo/seed', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: demoUserId })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('Demo data seeded:', data);
                }
            } catch (err) {
                console.warn('Demo data seeding skipped (database may not be running):', err);
            }
            
            onLogin({ userId: demoUserId, email: 'demo@gmail.com' });
            setLoading(false);
        }, 800);
        return;
    }

    // Simple validation
    if (!isLogin && password !== confirmPass) {
        setError("Passwords do not match");
        setLoading(false);
        return;
    }

    try {
      if (isLogin) {
        const response = await axios.post('http://localhost:5000/api/auth/login', {
          email,
          password,
        });
        const data = response.data;

        if (data?.success && data.user) {
          onLogin({ userId: data.user._id, email: data.user.email });
        } else {
          const message = data?.message || 'User credentials not found';
          setError(message);
          // Smoothly redirect to signup after a short delay
          setTimeout(() => {
            setIsLogin(false);
          }, 2000);
          setLoading(false);
          return;
        }
      } else {
        const response = await axios.post('http://localhost:5000/api/auth/signup', {
          name,
          email,
          password,
        });
        const data = response.data;
        onLogin({ userId: data._id, email: data.email });
      }
    } catch (err: any) {
      if (isLogin) {
        const message = err?.response?.data?.message || 'User credentials not found';
        setError(message);
        setTimeout(() => {
          setIsLogin(false);
        }, 2000);
      } else {
        const message = err?.response?.data?.message || 'Signup failed. Please try again.';
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Social login removed

  const fillDemoCreds = () => {
      setEmail('demo@gmail.com');
      setPassword('demo123');
      setIsLogin(true);
  };

  return (
    <div className="min-h-screen flex bg-surface-0 dark:bg-surface-900 font-sans transition-colors duration-300 relative">
        
      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 md:top-6 md:right-6 z-50">
          <button 
              onClick={toggleTheme}
              className="p-2 md:p-3 rounded-full bg-surface-100 dark:bg-surface-800 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-200 dark:hover:bg-surface-700 transition shadow-sm border border-surface-200 dark:border-surface-700"
          >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
      </div>

      {/* === LEFT SIDE: HERO SECTION (Hidden on mobile) === */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-surface-50 dark:bg-surface-900 items-center justify-center p-12 lg:p-16">
        
        {/* Background Gradients & Shapes */}
        <div className="absolute inset-0 z-0 overflow-hidden">
            {/* Light Mode Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:opacity-0 transition-opacity duration-500"></div>
            {/* Dark Mode Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-surface-900 via-[#0B101B] to-[#0f172a] opacity-0 dark:opacity-100 transition-opacity duration-500"></div>
            
            {/* Abstract Orbs */}
            <motion.div 
                animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-primary-300/20 dark:bg-primary-500/10 rounded-full blur-[100px]"
            />
            <motion.div 
                animate={{ scale: [1, 1.1, 1], x: [0, -30, 0], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-secondary-300/20 dark:bg-secondary-500/10 rounded-full blur-[80px]"
            />
        </div>
        
        <div className="relative z-10 w-full max-w-2xl">
            {/* Logo */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex h-16 w-16 bg-white/40 dark:bg-white/5 rounded-2xl border border-white/50 dark:border-white/10 items-center justify-center mb-10 shadow-xl backdrop-blur-md"
            >
                <BizGenieLogo className="h-10 w-10" />
            </motion.div>
            
            {/* Headline */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-8"
            >
                <h1 className="text-4xl xl:text-5xl font-extrabold leading-[1.15] text-text-light-primary dark:text-white tracking-tight">
                    Automation for <br className="hidden xl:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500 dark:from-primary-400 dark:to-secondary-400">
                        {typewriterText}
                    </span>
                    <span className={`${cursor ? 'opacity-100' : 'opacity-0'} text-primary-500 ml-1 font-light`}>|</span>
                </h1>
            </motion.div>

            {/* Subtitle */}
            <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg text-text-light-secondary dark:text-gray-400 leading-relaxed max-w-lg mb-12"
            >
                Powering real-time automation, intelligence, and document workflows for MSMEs.
            </motion.p>
            
            {/* Demo Creds Card */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="inline-block p-4 bg-white/50 dark:bg-surface-800/50 rounded-xl border border-white/60 dark:border-surface-700 backdrop-blur-sm shadow-sm cursor-pointer hover:bg-white/80 dark:hover:bg-surface-800/80 transition-all group"
              onClick={fillDemoCreds}
            >
               <div className="flex items-center text-text-light-primary dark:text-white mb-2 font-semibold text-sm">
                   <ShieldCheck className="h-4 w-4 mr-2 text-secondary-600 dark:text-secondary-400" />
                   Try Demo Account
               </div>
               <div className="flex gap-6 text-xs font-mono text-text-light-secondary dark:text-text-dark-secondary">
                 <p>Email: <span className="text-text-light-primary dark:text-white">demo@gmail.com</span></p>
                 <p>Pass: <span className="text-text-light-primary dark:text-white">demo123</span></p>
               </div>
            </motion.div>
        </div>
      </div>

      {/* === RIGHT SIDE: FORM === */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12 overflow-y-auto bg-surface-0 dark:bg-surface-900 border-l border-transparent dark:border-surface-800">
        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md pt-12 md:pt-0"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
               <div className="inline-flex h-12 w-12 bg-primary-50 dark:bg-surface-800 rounded-xl items-center justify-center mb-4">
                  <BizGenieLogo className="h-8 w-8" />
               </div>
               <h1 className="text-2xl font-bold text-text-light-primary dark:text-white">BizGenie.AI</h1>
          </div>

          {/* Header */}
          <div className="mb-8 text-center lg:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold text-text-light-primary dark:text-white mb-2">
                {isLogin ? 'Welcome Back' : 'Create Account'}
              </h2>
              <p className="text-sm sm:text-base text-text-light-tertiary dark:text-text-dark-tertiary">
                Enter your details to access your workspace.
              </p>
          </div>

          <div className="relative mb-8"></div>
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-2">
            {!isLogin && (
                <FloatingInput 
                    label="Full Name"
                    type="text"
                    value={name}
                    onChange={(e: any) => setName(e.target.value)}
                    icon={Mail} 
                    required
                />
            )}

            <FloatingInput 
                label="Email Address"
                type="email"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
                icon={Mail}
                required
            />

            <FloatingInput 
                label="Password"
                type="password"
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
                icon={Lock}
                required
                showPasswordToggle
            />

            {!isLogin && (
                <FloatingInput 
                    label="Confirm Password"
                    type="password"
                    value={confirmPass}
                    onChange={(e: any) => setConfirmPass(e.target.value)}
                    icon={Lock}
                    required
                    showPasswordToggle
                />
            )}

            {isLogin && (
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <input id="remember-me" type="checkbox" className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                        <label htmlFor="remember-me" className="ml-2 block text-sm text-text-light-secondary dark:text-text-dark-secondary">
                            Remember me
                        </label>
                    </div>
                    <button type="button" className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400">
                        Forgot password?
                    </button>
                </div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 mb-4 bg-error-50 dark:bg-error-500/10 text-error-700 dark:text-error-dark500 text-sm rounded-lg border border-error-100 dark:border-error-500/20 flex items-center"
              >
                <ShieldCheck className="h-4 w-4 mr-2" />
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 mt-4"
            >
              {loading ? (
                <><Loader2 className="animate-spin h-5 w-5 mr-2" /> {isLogin ? 'Signing In...' : 'Creating Account...'}</>
              ) : (
                <>{isLogin ? 'Sign In' : 'Create Account'} <ArrowRight className="ml-2 h-5 w-5" /></>
              )}
            </button>
          </form>

          {/* Mobile Demo Link for Convenience */}
          <div className="lg:hidden mt-6 text-center">
              <button 
                onClick={fillDemoCreds}
                className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary hover:text-primary-500 underline"
              >
                  Fill Demo Credentials
              </button>
          </div>

          <div className="mt-8 text-center">
            <span className="text-text-light-secondary dark:text-text-dark-secondary text-sm">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              onClick={() => { setIsLogin(!isLogin); setError(null); }}
              className="text-primary-600 dark:text-primary-400 font-semibold text-sm hover:underline transition-all"
            >
              {isLogin ? "Sign up" : "Log in"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
