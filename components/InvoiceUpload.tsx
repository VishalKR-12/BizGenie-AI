
import React, { useState, useRef, useEffect } from 'react';
import { generateResponse, isAiConfigured } from '../services/geminiService';
import { extractInvoiceWithRegex } from '../services/regexService';
import { InvoiceData } from '../types';
import { 
    UploadCloud, CheckCircle, FileText, Loader2, AlertCircle, 
    Sparkles, ChevronRight, X, FileCode, Download, Save, 
    FileJson, FileSpreadsheet, ChevronDown, Layers, Trash2, 
    Play, Plus, Eye, CheckSquare, RefreshCw, MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface InvoiceUploadProps {
  onSave?: (invoice: InvoiceData) => void;
  userId?: string;
  onBulkSaveComplete?: () => void;
}

interface BatchItem {
    id: string;
    file: File;
    preview: string | null;
    status: 'idle' | 'processing' | 'success' | 'error';
    data: InvoiceData | null;
    error: string | null;
    isTextMode: boolean;
    usedRegex?: boolean;
    confidence?: number;
}

export const InvoiceUpload: React.FC<InvoiceUploadProps> = ({ onSave, userId, onBulkSaveComplete }) => {
  const [queue, setQueue] = useState<BatchItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiBase = 'http://localhost:5000';
  const isDemoUser = userId === 'demo_user_001';
  
  // Actions State
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  
  // Demo data ONLY for demo users
  const demoInvoiceData: InvoiceData = {
    invoice_meta: {
      document_type: 'INVOICE',
      language: 'en',
      source_quality: 'DEMO',
      extraction_source: 'demo_seed',
      extraction_confidence: 100
    },
    supplier: {
      name: 'BuildMart Suppliers Pvt Ltd',
      address: '45 Industrial Area, Sector 18, Gurgaon, Haryana 122001',
      gstin: '06ABCDE1234F1Z5',
      phone: '+91-124-4567890'
    },
    customer: {
      name: 'Green Valley Construction',
      address: '12 MG Road, Bangalore, Karnataka 560001',
      gstin: '29XYZAB5678M1ZO'
    },
    invoice_details: {
      invoice_no: 'INV-2024-001',
      date: '2024-01-15',
      place_of_supply: 'Karnataka'
    },
    items: [
      {
        s_no: 1,
        date: '2024-01-15',
        description: 'Cement 53 Grade',
        hsn_sac: '25231000',
        qty: 500,
        rate: 450,
        amount: 225000
      },
      {
        s_no: 2,
        date: '2024-01-15',
        description: 'Steel Rods 12mm',
        hsn_sac: '72142000',
        qty: 25,
        rate: 48000,
        amount: 1200000
      },
      {
        s_no: 3,
        date: '2024-01-15',
        description: 'Red Bricks',
        hsn_sac: '69041000',
        qty: 10000,
        rate: 8,
        amount: 80000
      }
    ],
    tax_summary: {
      subtotal: 1505000,
      sgst_rate: 9,
      cgst_rate: 9,
      sgst_amount: 135450,
      cgst_amount: 135450,
      total: 1775900,
      amount_in_words: 'Seventeen Lakh Seventy Five Thousand Nine Hundred Only'
    },
    insights: {
      classification: 'Purchase - Raw Materials',
      is_tax_correct: 'YES',
      calculation_mismatch_notes: 'All calculations verified',
      inventory_updates: [
        { item: 'Cement 53 Grade', action: 'increase', quantity: 500 },
        { item: 'Steel Rods 12mm', action: 'increase', quantity: 25 },
        { item: 'Red Bricks', action: 'increase', quantity: 10000 }
      ],
      business_advice: 'Good deal on bulk cement purchase. Consider long-term supplier agreement.'
    }
  };
  
  // Computed
  const activeItem = queue.find(item => item.id === activeId);
  const stats = {
      total: queue.length,
      processed: queue.filter(i => i.status === 'success').length,
      pending: queue.filter(i => i.status === 'idle').length,
      errors: queue.filter(i => i.status === 'error').length
  };

  // --- CORE PROCESSING LOGIC ---

  const processItemAnalysis = async (item: BatchItem): Promise<BatchItem> => {
      if (!item.preview) return { ...item, status: 'error', error: 'File read error' };

      try {
          let result: InvoiceData | null = null;
          
      if (item.isTextMode) {
          // Regex fallback simulation
          await new Promise(resolve => setTimeout(resolve, 800));
          result = extractInvoiceWithRegex(item.preview);
      } else {
          // AI Call with fallback to OCR + regex on failure
          const base64Data = item.preview.split(',')[1];
          const mimeType = item.file.type;
          
          try {
            if (!isAiConfigured()) {
              throw new Error("API key missing");
            }
            result = await generateResponse(
              "Extract this invoice data following the strict JSON schema provided.", 
              base64Data, 
              mimeType
            );
          } catch (aiErr) {
            console.warn("Gemini extraction failed, attempting OCR + regex fallback:", aiErr);
            const ocrText = await extractTextForFallback(base64Data, mimeType);
            if (ocrText && ocrText.trim().length > 0) {
              result = extractInvoiceWithRegex(ocrText);
              return { ...item, status: 'success', data: result, error: null, usedRegex: true, confidence: result.invoice_meta.extraction_confidence };
            }
            return { ...item, status: 'error', error: 'AI unavailable and OCR/regex fallback failed for this file. Please check API key or try a clearer scan.' };
          }
          
          if (!result || !result.invoice_meta) {
              throw new Error("Invalid structure");
          }
      }
          
      return { ...item, status: 'success', data: result, error: null, usedRegex: item.isTextMode, confidence: result.invoice_meta.extraction_confidence };
      } catch (err) {
          console.error(err);
          return { ...item, status: 'error', error: 'Analysis failed' };
      }
  };

  const triggerSingleProcess = async (id: string, itemObj?: BatchItem) => {
      const targetItem = itemObj || queue.find(i => i.id === id);
      if (!targetItem || targetItem.status === 'processing') return;

      // Optimistic Status Update
      setQueue(prev => prev.map(i => i.id === id ? { ...i, status: 'processing' } : i));

      // Process
      const processed = await processItemAnalysis(targetItem);

      // Result Update
      setQueue(prev => prev.map(i => i.id === id ? processed : i));
  };

  const handleProcessBatch = async () => {
      if (isBatchProcessing) return;
      setIsBatchProcessing(true);
      
      const pendingItems = queue.filter(item => item.status === 'idle' || item.status === 'error');
      
      for (const item of pendingItems) {
          setActiveId(item.id); // Follow processing cursor
          
          // Mark current as processing
          setQueue(prev => prev.map(q => q.id === item.id ? { ...q, status: 'processing' } : q));

          const processedItem = await processItemAnalysis(item);

          // Update with results
          setQueue(prev => prev.map(q => q.id === item.id ? processedItem : q));
          
          // Slight delay for UX and rate limiting
          if (pendingItems.length > 1) await new Promise(r => setTimeout(r, 500));
      }
      
      setIsBatchProcessing(false);
  };

  // --- FILE INPUT & DECISION MATRIX ---

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
        const newItems: BatchItem[] = [];
        
        for (let i = 0; i < e.target.files.length; i++) {
            const file = e.target.files[i];
            const isText = file.type === "text/plain";
            const id = Date.now().toString() + Math.random().toString(36).substr(2, 9) + i;
            
            // Async File Read
            const preview = await new Promise<string | null>((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target?.result as string);
                if (isText) reader.readAsText(file);
                else reader.readAsDataURL(file);
            });

            newItems.push({
                id,
                file,
                preview,
                status: 'idle',
                data: null,
                error: null,
                isTextMode: isText
            });
        }

        // === DECISION LOGIC ===
        // 1. Single File into Empty Queue -> Auto Process (Single Mode)
        // 2. Multiple Files or Existing Queue -> Batch Mode (Add to Queue, User starts)
        const isSingleImmediate = newItems.length === 1 && queue.length === 0;

        setQueue(prev => [...prev, ...newItems]);
        
        if (isSingleImmediate) {
            const item = newItems[0];
            setActiveId(item.id);
            triggerSingleProcess(item.id, item);
        } else {
            // Batch Mode: just focus the first new item if nothing is selected
            if (!activeId && newItems.length > 0) {
                setActiveId(newItems[0].id);
            }
        }
        
        // Reset input for next upload
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // --- UI HANDLERS ---

  const removeItem = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const newQueue = queue.filter(i => i.id !== id);
      setQueue(newQueue);
      if (activeId === id) {
          setActiveId(newQueue.length > 0 ? newQueue[0].id : null);
      }
  };

  const handleSave = async (item: BatchItem) => {
      if (item.data) {
          // Call legacy onSave prop if provided
          if (onSave) {
              onSave(item.data);
          }
          
          // Save to database if userId is available
          if (userId) {
              try {
                  const response = await fetch(`${apiBase}/api/invoices`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                          userId,
                          invoiceData: item.data,
                          isDemo: false
                      })
                  });
                  
                  if (response.ok) {
                      const savedInvoice = await response.json();
                      console.log('Invoice saved to database:', savedInvoice);
                      // You could show a success message here
                  }
              } catch (error) {
                  console.error('Failed to save invoice to database:', error);
                  // You could show an error message here
              }
          }
      }
  };

  const handleSaveAll = async () => {
      const successItems = queue.filter(item => item.status === 'success' && item.data);

      if (!userId || successItems.length === 0) {
          return;
      }

      try {
          setIsSavingAll(true);
          const response = await fetch(`${apiBase}/api/invoices/save`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  userId,
                  invoices: successItems.map(item => item.data)
              })
          });

          if (!response.ok) {
              console.error('Bulk invoice save failed with status', response.status);
              return;
          }

          const result = await response.json();
          console.log('Bulk invoices saved:', result);
          if (!result.success) {
              console.error('Bulk save reported failure:', result.error);
              return;
          }
          if (onBulkSaveComplete) {
              onBulkSaveComplete();
          } else {
              alert('All invoices saved successfully.');
          }
      } catch (error) {
          console.error('Failed to bulk save invoices:', error);
      } finally {
          setIsSavingAll(false);
      }
  };

  // For demo users only, preload with demo data
  useEffect(() => {
    if (isDemoUser) {
      // Preload with demo invoice data ONLY for demo users
      const demoBatchItem: BatchItem = {
        id: 'demo-invoice-1',
        file: new File([], 'demo_invoice.pdf'),
        preview: null,
        status: 'success',
        data: demoInvoiceData,
        error: null,
        isTextMode: false,
        usedRegex: false,
        confidence: 100
      };
      setQueue([demoBatchItem]);
      setActiveId('demo-invoice-1');
    }
    // Do NOT preload anything for new real users
  }, [isDemoUser]);

  const handleDownload = (format: 'json' | 'csv') => {
    if (!activeItem || !activeItem.data) return;
    const invoiceData = activeItem.data;
    
    let content = '';
    let mimeType = '';
    let extension = '';

    if (format === 'json') {
      content = JSON.stringify(invoiceData, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      const headers = ["Invoice No", "Date", "Supplier", "Customer", "Item Description", "Qty", "Rate", "Amount", "Total"];
      const rows = invoiceData.items.map(item => [
        `"${invoiceData.invoice_details.invoice_no}"`,
        `"${invoiceData.invoice_details.date}"`,
        `"${invoiceData.supplier.name}"`,
        `"${invoiceData.customer.name}"`,
        `"${item.description}"`,
        item.qty,
        item.rate,
        item.amount,
        invoiceData.tax_summary.total
      ].join(","));
      
      content = [headers.join(","), ...rows].join("\n");
      mimeType = 'text/csv';
      extension = 'csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice_${invoiceData.invoice_details.invoice_no || 'extracted'}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadMenuOpen(false);
  };

  const renderExtractionBadge = (item: BatchItem) => {
    if (item.usedRegex) {
        const conf = item.confidence ?? item.data?.invoice_meta.extraction_confidence;
        return (
          <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
            Extracted using regex{conf ? ` • ${conf}%` : ''}
          </span>
        );
    }
    return null;
  };

  // --- OCR / PDF TEXT HELPERS (browser-only, dynamic imports to save bundle) ---
  const extractTextFromPdf = async (base64Data: string): Promise<string | null> => {
    try {
      const binary = atob(base64Data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const pdfjs = await import('pdfjs-dist');
      // Set worker
      if ((pdfjs as any).GlobalWorkerOptions) {
        (pdfjs as any).GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.js', import.meta.url).toString();
      }

      const loadingTask = (pdfjs as any).getDocument({ data: bytes });
      const pdf = await loadingTask.promise;
      const pageTexts: string[] = [];

      const pageCount = Math.min(pdf.numPages, 3); // limit for performance
      for (let p = 1; p <= pageCount; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const strings = content.items.map((it: any) => it.str).join(' ');
        pageTexts.push(strings);
      }
      const combined = pageTexts.join('\n').trim();
      return combined || null;
    } catch (err) {
      console.warn("PDF text extraction failed:", err);
      return null;
    }
  };

  const extractTextFromImage = async (base64Data: string, mimeType: string): Promise<string | null> => {
    try {
      const { default: Tesseract } = await import('tesseract.js');
      const { data } = await Tesseract.recognize(`data:${mimeType};base64,${base64Data}`, 'eng', { logger: () => {} });
      const text = data?.text?.trim() || '';
      return text.length > 10 ? text : null;
    } catch (err) {
      console.warn("Image OCR failed:", err);
      return null;
    }
  };

  const extractTextForFallback = async (base64Data: string, mimeType: string): Promise<string | null> => {
    if (mimeType.startsWith('text/')) {
      return atob(base64Data);
    }
    if (mimeType === 'application/pdf') {
      return await extractTextFromPdf(base64Data);
    }
    if (mimeType.startsWith('image/')) {
      return await extractTextFromImage(base64Data, mimeType);
    }
    return null;
  };

  return (
    <div className="h-full md:h-[calc(100vh-6rem)] p-4 md:p-6 max-w-[1600px] mx-auto flex flex-col lg:flex-row gap-6">
      
      {/* LEFT SIDEBAR: BATCH QUEUE */}
      {/* On mobile: full width, scrollable, max height. On Desktop: Fixed width sidebar */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full lg:w-80 xl:w-96 flex flex-col bg-surface-0 dark:bg-surface-800 rounded-2xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden flex-shrink-0 h-80 lg:h-auto"
      >
          {/* Queue Header */}
          <div className="p-4 md:p-5 border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900/50">
              <div className="flex items-center justify-between mb-2">
                  <h2 className="font-bold text-text-light-primary dark:text-white flex items-center gap-2 text-sm md:text-base">
                      <Layers className="h-5 w-5 text-primary-500" />
                      Doc Queue
                  </h2>
                  <span className="text-xs font-medium px-2 py-1 bg-surface-200 dark:bg-surface-700 rounded-full text-text-light-secondary dark:text-text-dark-secondary">
                      {stats.processed}/{stats.total} Done
                  </span>
              </div>
              
              <div className="flex gap-2 mt-4">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 px-2 md:px-3 bg-surface-0 dark:bg-surface-800 border border-surface-300 dark:border-surface-600 rounded-lg text-xs md:text-sm font-medium hover:bg-surface-50 dark:hover:bg-surface-700 transition flex items-center justify-center gap-2 text-text-light-primary dark:text-white shadow-sm"
                  >
                      <Plus size={16} /> Add Files
                  </button>
                  <button 
                    onClick={handleProcessBatch}
                    disabled={isBatchProcessing || stats.pending === 0}
                    className="flex-1 py-2 px-2 md:px-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-500/50 rounded-lg text-xs md:text-sm font-medium text-white transition flex items-center justify-center gap-2 shadow-sm disabled:cursor-not-allowed"
                  >
                      {isBatchProcessing ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} 
                      Run Batch
                  </button>
              </div>
              <input 
                  type="file" 
                  multiple 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFiles} 
                  accept="image/*,application/pdf,text/plain"
              />
          </div>

          {/* Queue List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
              {queue.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-text-light-muted dark:text-text-dark-muted p-4 text-center">
                      <UploadCloud className="h-10 w-10 md:h-12 md:w-12 mb-3 opacity-20" />
                      <p className="text-sm">Queue is empty.</p>
                      <p className="text-xs mt-1">Upload 1 file for instant analysis<br/>or multiple for batch mode.</p>
                  </div>
              ) : (
                  <AnimatePresence>
                      {queue.map((item) => (
                          <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              onClick={() => setActiveId(item.id)}
                              className={`p-3 rounded-xl cursor-pointer border transition-all duration-200 group relative
                                  ${activeId === item.id 
                                      ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-500/50 ring-1 ring-primary-500/20' 
                                      : 'bg-surface-50 dark:bg-surface-800 border-transparent hover:bg-surface-100 dark:hover:bg-surface-700'}`}
                          >
                              <div className="flex items-center gap-3">
                                  {/* Status Icon */}
                                  <div className="flex-shrink-0">
                                      {item.status === 'processing' && <Loader2 className="h-5 w-5 text-primary-500 animate-spin" />}
                                      {item.status === 'success' && <CheckCircle className="h-5 w-5 text-success-500" />}
                                      {item.status === 'error' && <AlertCircle className="h-5 w-5 text-error-500" />}
                                      {item.status === 'idle' && <div className="h-5 w-5 rounded-full border-2 border-surface-300 dark:border-surface-600" />}
                                  </div>
                                  
                                  <div className="flex-1 min-w-0">
                                      <p className={`text-sm font-medium truncate ${activeId === item.id ? 'text-primary-700 dark:text-primary-400' : 'text-text-light-primary dark:text-white'}`}>
                                          {item.file.name}
                                      </p>
                                      <div className="flex items-center gap-2 text-xs text-text-light-tertiary dark:text-text-dark-tertiary flex-wrap">
                                          <span>
                                            {item.status === 'idle' ? 'Pending' : 
                                             item.status === 'processing' ? 'Analyzing...' : 
                                             item.status === 'success' ? 'Completed' : 'Failed'}
                                          </span>
                                          {renderExtractionBadge(item)}
                                      </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-1">
                                    {/* Manual Play Button for Idle items */}
                                    {item.status === 'idle' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); triggerSingleProcess(item.id); }}
                                            className="p-1.5 hover:bg-surface-200 dark:hover:bg-surface-600 rounded-lg text-text-light-muted hover:text-primary-500 transition lg:opacity-0 lg:group-hover:opacity-100"
                                            title="Process this item"
                                        >
                                            <Play size={14} fill="currentColor" />
                                        </button>
                                    )}

                                    <button 
                                        onClick={(e) => removeItem(item.id, e)}
                                        className="lg:opacity-0 lg:group-hover:opacity-100 p-1.5 hover:bg-error-50 dark:hover:bg-error-500/20 rounded-lg text-text-light-muted hover:text-error-500 transition"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                  </div>
                              </div>
                              {/* Progress Line */}
                              {item.status === 'processing' && (
                                  <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary-200 dark:bg-primary-900 overflow-hidden rounded-full">
                                      <motion.div 
                                          className="h-full bg-primary-500"
                                          initial={{ width: "0%" }}
                                          animate={{ width: "100%" }}
                                          transition={{ duration: 2, repeat: Infinity }}
                                      />
                                  </div>
                              )}
                          </motion.div>
                      ))}
                  </AnimatePresence>
              )}
          </div>
          
          {/* Batch Actions Footer */}
          {stats.processed > 0 && (
              <div className="p-4 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900/50">
                  <button 
                      onClick={handleSaveAll}
                      disabled={isSavingAll}
                      className="w-full py-2.5 rounded-xl bg-success-500 hover:bg-success-700 disabled:bg-success-400/70 text-black dark:text-white font-medium shadow-lg shadow-success-500/20 flex items-center justify-center gap-2 transition disabled:cursor-not-allowed"
                  >
                      {isSavingAll ? (
                          <>
                              <Loader2 size={18} className="animate-spin" /> Saving...
                          </>
                      ) : (
                          <>
                              <CheckSquare size={18} /> Save All Processed ({stats.processed})
                          </>
                      )}
                  </button>
              </div>
          )}
      </motion.div>


      {/* RIGHT SIDE: INSPECTOR / DETAILS */}
      <motion.div 
         className="flex-1 bg-surface-0 dark:bg-surface-800 rounded-3xl shadow-sm border border-surface-200 dark:border-surface-700 overflow-hidden flex flex-col relative min-h-[500px]"
      >
          {!activeItem ? (
              // EMPTY STATE - LARGE UPLOAD
              <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center">
                   <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="group cursor-pointer rounded-3xl border-2 border-dashed border-surface-300 dark:border-surface-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10 p-8 md:p-12 transition-all duration-300 w-full max-w-lg mx-auto"
                   >
                       <div className="h-16 w-16 md:h-20 md:w-20 bg-primary-50 dark:bg-surface-700 text-primary-500 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                          <Layers className="h-8 w-8 md:h-10 md:w-10" />
                       </div>
                       <h3 className="text-xl md:text-2xl font-bold text-text-light-primary dark:text-white mb-2">Smart Invoice Processing</h3>
                       <p className="text-sm md:text-base text-text-light-secondary dark:text-text-dark-secondary mb-6 max-w-md mx-auto">
                           Drop 1 file for instant AI analysis, or drop N files for batch queuing.<br/>Supports PDF, Images, and Raw Text.
                       </p>
                       <button className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium shadow-lg shadow-primary-500/25">
                           Select Documents
                       </button>
                   </div>
              </div>
          ) : (
              // ACTIVE ITEM VIEW
              <div className="flex flex-col h-full">
                  {/* Inspector Header */}
                  <div className="p-3 md:p-4 border-b border-surface-200 dark:border-surface-700 flex flex-wrap gap-2 items-center justify-between bg-surface-0 dark:bg-surface-800">
                      <div className="flex items-center gap-3 overflow-hidden">
                          <div className={`p-2 rounded-lg flex-shrink-0 ${activeItem.isTextMode ? 'bg-secondary-100 text-secondary-600' : 'bg-primary-100 text-primary-600'}`}>
                              {activeItem.isTextMode ? <FileCode size={20} /> : <FileText size={20} />}
                          </div>
                          <div className="min-w-0">
                              <h3 className="font-bold text-text-light-primary dark:text-white truncate max-w-[150px] md:max-w-xs">{activeItem.file.name}</h3>
                              <p className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary uppercase tracking-wider">
                                  {activeItem.status === 'success' ? 'Analysis Complete' : activeItem.status === 'processing' ? 'AI Analyzing...' : 'Waiting to Start'}
                              </p>
                          </div>
                      </div>

                      {/* Header Actions */}
                      <div className="flex items-center gap-1 md:gap-2 ml-auto">
                          {activeItem.status === 'success' && (
                              <>
                                <button 
                                    onClick={() => handleSave(activeItem)}
                                    className="p-2 hover:bg-surface-100 dark:hover:bg-surface-700 text-text-light-secondary dark:text-text-dark-secondary rounded-lg transition" 
                                    title="Save this invoice"
                                >
                                    <Save size={20} />
                                </button>
                                <div className="relative">
                                    <button 
                                        onClick={() => setDownloadMenuOpen(!downloadMenuOpen)}
                                        className="p-2 hover:bg-surface-100 dark:hover:bg-surface-700 text-text-light-secondary dark:text-text-dark-secondary rounded-lg transition"
                                        title="Download"
                                    >
                                        <Download size={20} />
                                    </button>
                                    {downloadMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-surface-800 rounded-xl shadow-xl border border-surface-200 dark:border-surface-700 z-50">
                                            <button onClick={() => handleDownload('json')} className="w-full text-left px-4 py-3 text-sm hover:bg-surface-50 dark:hover:bg-surface-700 flex items-center gap-2 dark:text-white"><FileJson size={16}/> JSON</button>
                                            <button onClick={() => handleDownload('csv')} className="w-full text-left px-4 py-3 text-sm hover:bg-surface-50 dark:hover:bg-surface-700 flex items-center gap-2 dark:text-white"><FileSpreadsheet size={16}/> CSV</button>
                                        </div>
                                    )}
                                </div>
                              </>
                          )}
                          <button onClick={() => setActiveId(null)} className="p-2 hover:bg-error-50 dark:hover:bg-error-500/10 text-text-light-muted hover:text-error-500 rounded-lg transition">
                              <X size={20} />
                          </button>
                      </div>
                  </div>

                  {/* Split Content: Preview vs Results */}
                  {/* Stack on mobile/tablet, Row on XL screens */}
                  <div className="flex-1 overflow-hidden flex flex-col xl:flex-row">
                      {/* Source Preview */}
                      <div className="w-full xl:w-1/2 p-4 md:p-6 bg-surface-50 dark:bg-surface-900/50 flex flex-col items-center justify-center border-b xl:border-b-0 xl:border-r border-surface-200 dark:border-surface-700 min-h-[300px] xl:min-h-0 flex-shrink-0">
                          {activeItem.preview ? (
                              activeItem.isTextMode ? (
                                  <div className="w-full h-full p-4 bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 font-mono text-xs overflow-auto whitespace-pre-wrap shadow-inner dark:text-gray-300">
                                      {activeItem.preview}
                                  </div>
                              ) : (
                                  <img src={activeItem.preview} alt="Doc" className="max-w-full max-h-full object-contain rounded-lg shadow-lg" />
                              )
                          ) : (
                              <Loader2 className="animate-spin text-text-light-muted" />
                          )}
                      </div>

                      {/* Extraction Data */}
                      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-surface-0 dark:bg-surface-800 relative custom-scrollbar">
                          {activeItem.status === 'idle' && (
                              <div className="h-full flex flex-col items-center justify-center text-text-light-muted dark:text-text-dark-muted py-10 xl:py-0">
                                  <Sparkles className="h-12 w-12 mb-4 opacity-50" />
                                  <p className="text-lg font-medium">Ready to Analyze</p>
                                  <div className="flex flex-col sm:flex-row gap-4 mt-6 w-full max-w-xs sm:max-w-none justify-center">
                                      <button onClick={() => triggerSingleProcess(activeItem.id)} className="px-4 py-2 bg-secondary-500 hover:bg-secondary-600 text-white rounded-lg font-medium transition text-center">
                                          Process This Item
                                      </button>
                                      {queue.length > 1 && (
                                          <button onClick={handleProcessBatch} className="px-4 py-2 border border-primary-500 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 rounded-lg font-medium transition text-center">
                                              Process All Pending
                                          </button>
                                      )}
                                  </div>
                              </div>
                          )}

                          {activeItem.status === 'processing' && (
                              <div className="h-full flex flex-col items-center justify-center text-primary-500 py-10 xl:py-0">
                                  <Loader2 className="h-12 w-12 mb-4 animate-spin" />
                                  <p className="font-medium animate-pulse">AI is reading document...</p>
                              </div>
                          )}

                          {activeItem.status === 'error' && (
                              <div className="h-full flex flex-col items-center justify-center text-error-500 py-10 xl:py-0">
                                  <AlertCircle className="h-12 w-12 mb-4" />
                                  <p className="font-medium">{activeItem.error || "Analysis Failed"}</p>
                              </div>
                          )}

                          {activeItem.status === 'success' && activeItem.data && (
                              <div className="space-y-8 animate-fade-in">
                                  {/* Header Info */}
                                  <div className="grid grid-cols-1 gap-6">
                                      <div className="bg-surface-50 dark:bg-surface-700/30 p-4 rounded-xl border border-surface-100 dark:border-surface-600">
                                          <h3 className="text-xs font-bold text-primary-500 uppercase tracking-widest mb-2">Vendor Details</h3>
                                          <p className="font-bold text-lg text-text-light-primary dark:text-white">{activeItem.data.supplier.name}</p>
                                          <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mt-1">{activeItem.data.supplier.address}</p>
                                          <div className="mt-2 text-xs font-mono text-text-light-tertiary dark:text-text-dark-tertiary">GSTIN: {activeItem.data.supplier.gstin}</div>
                                      </div>
                                      <div className="flex flex-wrap gap-4 justify-between items-end pb-4 border-b border-surface-100 dark:border-surface-700">
                                          <div>
                                              <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">Invoice #</p>
                                              <p className="font-bold text-xl text-text-light-primary dark:text-white">{activeItem.data.invoice_details.invoice_no}</p>
                                          </div>
                                          <div className="text-left sm:text-right">
                                              <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">Date</p>
                                              <p className="font-medium text-text-light-primary dark:text-white">{activeItem.data.invoice_details.date}</p>
                                          </div>
                                      </div>
                                  </div>

                                  {/* Items Table - Scrollable */}
                                  <div className="overflow-hidden rounded-xl border border-surface-200 dark:border-surface-600">
                                      <div className="overflow-x-auto">
                                          <table className="min-w-full text-left text-sm whitespace-nowrap">
                                              <thead className="bg-surface-50 dark:bg-surface-700/50 text-text-light-secondary dark:text-text-dark-secondary">
                                                  <tr>
                                                      <th className="px-4 py-3">Item</th>
                                                      <th className="px-4 py-3 text-right">Qty</th>
                                                      <th className="px-4 py-3 text-right">Price</th>
                                                      <th className="px-4 py-3 text-right">Total</th>
                                                  </tr>
                                              </thead>
                                              <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                                                  {activeItem.data.items.map((item, idx) => (
                                                      <tr key={idx}>
                                                          <td className="px-4 py-2 font-medium text-text-light-primary dark:text-white max-w-[150px] truncate">{item.description}</td>
                                                          <td className="px-4 py-2 text-right text-text-light-secondary dark:text-text-dark-secondary">{item.qty}</td>
                                                          <td className="px-4 py-2 text-right text-text-light-secondary dark:text-text-dark-secondary">{item.rate}</td>
                                                          <td className="px-4 py-2 text-right font-bold text-text-light-primary dark:text-white">{item.amount}</td>
                                                      </tr>
                                                  ))}
                                              </tbody>
                                              <tfoot className="bg-surface-50 dark:bg-surface-700/50">
                                                  {/* Subtotal */}
                                                  <tr>
                                                      <td colSpan={3} className="px-4 py-2 text-right text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">Subtotal</td>
                                                      <td className="px-4 py-2 text-right text-sm font-medium text-text-light-primary dark:text-white">₹{activeItem.data.tax_summary.subtotal}</td>
                                                  </tr>
                                                  
                                                  {/* SGST */}
                                                  {(activeItem.data.tax_summary.sgst_amount > 0 || activeItem.data.tax_summary.sgst_rate > 0) && (
                                                      <tr>
                                                          <td colSpan={3} className="px-4 py-1 text-right text-xs text-text-light-tertiary dark:text-text-dark-tertiary">
                                                              SGST {activeItem.data.tax_summary.sgst_rate ? `(${activeItem.data.tax_summary.sgst_rate}%)` : ''}
                                                          </td>
                                                          <td className="px-4 py-1 text-right text-xs text-text-light-secondary dark:text-text-dark-secondary">
                                                              +₹{activeItem.data.tax_summary.sgst_amount}
                                                          </td>
                                                      </tr>
                                                  )}
                                                  
                                                  {/* CGST */}
                                                  {(activeItem.data.tax_summary.cgst_amount > 0 || activeItem.data.tax_summary.cgst_rate > 0) && (
                                                      <tr>
                                                          <td colSpan={3} className="px-4 py-1 text-right text-xs text-text-light-tertiary dark:text-text-dark-tertiary">
                                                              CGST {activeItem.data.tax_summary.cgst_rate ? `(${activeItem.data.tax_summary.cgst_rate}%)` : ''}
                                                          </td>
                                                          <td className="px-4 py-1 text-right text-xs text-text-light-secondary dark:text-text-dark-secondary">
                                                              +₹{activeItem.data.tax_summary.cgst_amount}
                                                          </td>
                                                      </tr>
                                                  )}

                                                  {/* Grand Total */}
                                                  <tr className="border-t border-surface-200 dark:border-surface-600">
                                                      <td colSpan={3} className="px-4 py-3 text-right font-bold text-text-light-primary dark:text-white">Grand Total</td>
                                                      <td className="px-4 py-3 text-right font-bold text-primary-600 dark:text-primary-400 text-lg">₹{activeItem.data.tax_summary.total}</td>
                                                  </tr>
                                              </tfoot>
                                          </table>
                                      </div>
                                  </div>

                                  {/* Insights */}
                                  <div className={`p-4 rounded-xl text-sm ${activeItem.data.insights.is_tax_correct === "YES" ? "bg-success-50 dark:bg-success-900/20 text-success-800 dark:text-success-300" : "bg-warning-50 dark:bg-warning-900/20 text-warning-800 dark:text-warning-300"}`}>
                                      <p className="font-bold mb-1 flex items-center">
                                          <Sparkles className="h-4 w-4 mr-2" /> AI Insight
                                      </p>
                                      <p className="italic">"{activeItem.data.insights.business_advice}"</p>
                                  </div>
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          )}
      </motion.div>
    </div>
  );
};
