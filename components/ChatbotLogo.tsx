import React from 'react';

export const ChatbotLogo = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="chatGradient" x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2563EB" /> {/* Blue */}
        <stop offset="100%" stopColor="#22D3EE" /> {/* Cyan */}
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    
    {/* Diamond Background */}
    <rect x="50" y="7" width="60" height="60" rx="10" transform="rotate(45 50 7)" fill="url(#chatGradient)" opacity="0.1" stroke="url(#chatGradient)" strokeWidth="2" />
    
    {/* Circuit Traces - Top */}
    <path d="M50 20 V35" stroke="#1E40AF" strokeWidth="6" strokeLinecap="round" />
    <circle cx="50" cy="20" r="5" fill="#1E40AF" />
    
    {/* Circuit Traces - Bottom */}
    <path d="M50 80 V65" stroke="#06B6D4" strokeWidth="6" strokeLinecap="round" />
    <circle cx="50" cy="80" r="5" fill="#06B6D4" />

    {/* Circuit Traces - Left */}
    <path d="M20 50 H35" stroke="#1E40AF" strokeWidth="6" strokeLinecap="round" />
    <circle cx="20" cy="50" r="5" fill="#1E40AF" />
    
    {/* Circuit Traces - Right */}
    <path d="M80 50 H65" stroke="#06B6D4" strokeWidth="6" strokeLinecap="round" />
    <circle cx="80" cy="50" r="5" fill="#06B6D4" />

    {/* Center Connection */}
    <path d="M35 50 Q 50 50 50 35" stroke="#1E40AF" strokeWidth="4" fill="none" />
    <path d="M65 50 Q 50 50 50 65" stroke="#06B6D4" strokeWidth="4" fill="none" />
    <path d="M50 35 Q 50 50 65 50" stroke="#22D3EE" strokeWidth="4" fill="none" opacity="0.5" />
    <path d="M50 65 Q 50 50 35 50" stroke="#1E40AF" strokeWidth="4" fill="none" opacity="0.5" />
    
    {/* Center Node */}
    <circle cx="50" cy="50" r="4" fill="white" />
  </svg>
);