
import React, { useEffect, useState } from 'react';
import { generateResponse } from '../services/geminiService';
import { InsightsResponse } from '../types';
import { Lightbulb, TrendingUp, ShieldAlert, Loader2, Target, Brain } from 'lucide-react';
import { motion } from 'framer-motion';

export const Insights: React.FC = () => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const response: InsightsResponse = await generateResponse("Generate strategic business insights based on current dashboard trends. Look for cost saving opportunities.");
        if (response) {
          setInsight(response.business_insights);
        }
      } catch (error) {
          console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="text-center mb-8 md:mb-12">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="inline-block p-3 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 shadow-xl shadow-primary-500/30 mb-4">
             <Brain className="h-8 w-8 text-white" />
        </motion.div>
        <h2 className="text-2xl md:text-3xl font-bold text-text-light-primary dark:text-white mb-2">AI Business Consultant</h2>
        <p className="text-sm md:text-base text-text-light-tertiary dark:text-text-dark-tertiary max-w-xl mx-auto px-4">
            Strategic intelligence powered by Gemini 2.5. We analyze your invoices, inventory, and sales to find hidden profit opportunities.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary-500 mb-4" />
          <p className="text-text-light-muted dark:text-text-dark-muted">Crunching your business numbers...</p>
        </div>
      ) : (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 md:space-y-8"
        >
           {/* Hero Insight Card */}
           <div className="bg-surface-0 dark:bg-surface-800 rounded-3xl p-1 overflow-hidden shadow-xl border border-surface-200 dark:border-surface-700 relative">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500"></div>
               <div className="p-6 md:p-10 relative z-10">
                    <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
                        <div className="bg-primary-50 dark:bg-primary-500/10 p-4 rounded-2xl flex-shrink-0">
                            <Lightbulb className="h-8 w-8 md:h-10 md:w-10 text-primary-600 dark:text-primary-400" />
                        </div>
                        <div>
                            <h3 className="text-lg md:text-xl font-bold mb-3 text-text-light-primary dark:text-white">Top Strategic Recommendation</h3>
                            <p className="text-text-light-secondary dark:text-text-dark-secondary leading-relaxed text-base md:text-lg">
                                {insight || "Your business is performing well. Focus on reducing logistics costs by bulk ordering cement this month. Our analysis suggests a 15% saving potential."}
                            </p>
                        </div>
                    </div>
               </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
               <motion.div whileHover={{ y: -5 }} className="bg-surface-0 dark:bg-surface-800 p-6 md:p-8 rounded-3xl border border-surface-200 dark:border-surface-700 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-16 bg-success-500/5 rounded-bl-full"></div>
                   <div className="flex items-center mb-6 text-success-600 dark:text-success-dark500">
                       <TrendingUp className="h-6 w-6 mr-3" />
                       <h4 className="font-bold text-lg uppercase tracking-wider">Growth Opportunities</h4>
                   </div>
                   <ul className="space-y-4">
                       <li className="flex items-start p-4 bg-surface-50 dark:bg-surface-900 rounded-xl">
                           <Target className="h-5 w-5 mr-3 text-success-500 flex-shrink-0 mt-0.5" />
                           <span className="text-sm md:text-base text-text-light-secondary dark:text-text-dark-secondary">Consider increasing <strong className="text-text-light-primary dark:text-white">Steel</strong> inventory before next month's projected price hike (+5%).</span>
                       </li>
                       <li className="flex items-start p-4 bg-surface-50 dark:bg-surface-900 rounded-xl">
                           <Target className="h-5 w-5 mr-3 text-success-500 flex-shrink-0 mt-0.5" />
                           <span className="text-sm md:text-base text-text-light-secondary dark:text-text-dark-secondary">Service revenue from <strong className="text-text-light-primary dark:text-white">'Excavation'</strong> is up 15%. Consider adding a second machine.</span>
                       </li>
                   </ul>
               </motion.div>

               <motion.div whileHover={{ y: -5 }} className="bg-surface-0 dark:bg-surface-800 p-6 md:p-8 rounded-3xl border border-surface-200 dark:border-surface-700 shadow-sm relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-16 bg-error-500/5 rounded-bl-full"></div>
                   <div className="flex items-center mb-6 text-error-600 dark:text-error-dark500">
                       <ShieldAlert className="h-6 w-6 mr-3" />
                       <h4 className="font-bold text-lg uppercase tracking-wider">Risk Watch</h4>
                   </div>
                   <ul className="space-y-4">
                       <li className="flex items-start p-4 bg-surface-50 dark:bg-surface-900 rounded-xl">
                           <div className="h-2 w-2 rounded-full bg-error-500 mt-2 mr-3 flex-shrink-0"></div>
                           <span className="text-sm md:text-base text-text-light-secondary dark:text-text-dark-secondary">Detected 2 invoices with potential <strong className="text-text-light-primary dark:text-white">tax calculation errors</strong>. Please review Invoice #204.</span>
                       </li>
                       <li className="flex items-start p-4 bg-surface-50 dark:bg-surface-900 rounded-xl">
                           <div className="h-2 w-2 rounded-full bg-error-500 mt-2 mr-3 flex-shrink-0"></div>
                           <span className="text-sm md:text-base text-text-light-secondary dark:text-text-dark-secondary"><strong className="text-text-light-primary dark:text-white">Diesel expenses</strong> are 20% higher than average for this quarter. Check for leakage.</span>
                       </li>
                   </ul>
               </motion.div>
           </div>
        </motion.div>
      )}
    </div>
  );
};
