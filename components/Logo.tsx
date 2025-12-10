import React from 'react';

export const BizGenieLogo = ({ className = "h-10 w-10" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
     {/* Document Outline */}
     <path d="M40 10H80C85.5228 10 90 14.4772 90 20V80C90 85.5228 85.5228 90 80 90H35C29.4772 90 25 85.5228 25 80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-text-light-primary dark:text-white"/>
     
     {/* Document Lines */}
     <path d="M50 25H70" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="text-text-light-primary dark:text-white opacity-40"/>
     <path d="M50 38H70" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="text-text-light-primary dark:text-white opacity-40"/>

     {/* Brain - Left Side (Blue) */}
     <path d="M40 25C40 16.7 33.3 10 25 10C16.7 10 10 16.7 10 25C10 28.5 11.2 31.7 13.2 34.2C11.2 36.3 10 39.2 10 42.5C10 45.8 11.2 48.7 13.2 50.8C11.2 53.3 10 56.5 10 60C10 68.3 16.7 75 25 75C31 75 36.1 71.6 38.5 66.5" stroke="#219EFF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
     {/* Brain Nodes */}
     <circle cx="25" cy="25" r="3" fill="#219EFF"/>
     <circle cx="18" cy="42" r="3" fill="#219EFF"/>
     <circle cx="25" cy="60" r="3" fill="#219EFF"/>
     {/* Brain Connections */}
     <path d="M25 25L35 32" stroke="#219EFF" strokeWidth="4" strokeLinecap="round"/>
     <path d="M18 42H35" stroke="#219EFF" strokeWidth="4" strokeLinecap="round"/>
     <path d="M25 60L35 52" stroke="#219EFF" strokeWidth="4" strokeLinecap="round"/>

     {/* Bar Charts at Bottom */}
     <path d="M48 75V60" stroke="#219EFF" strokeWidth="8" strokeLinecap="round"/> 
     <path d="M62 75V50" stroke="#219EFF" strokeWidth="8" strokeLinecap="round"/> 
     <path d="M76 75V45" stroke="#2EE4CF" strokeWidth="8" strokeLinecap="round"/> 

     {/* Growth Arrow */}
     <path d="M40 55L58 38L78 18" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-text-light-primary dark:text-white"/>
     <path d="M78 18V32" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-text-light-primary dark:text-white"/>
     <path d="M78 18H64" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="text-text-light-primary dark:text-white"/>
  </svg>
);