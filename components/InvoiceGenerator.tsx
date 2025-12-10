
import React, { useState, useEffect, useRef } from 'react';
import { generateInvoiceDraft } from '../services/geminiService';
import { InvoiceDraft, VendorProfile } from '../types';
import { 
    Printer, Download, Wand2, Plus, Trash2, Save, 
    ChevronLeft, ChevronRight, FileText, Settings, UserCircle, Briefcase, X 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DocumentViewer, DocumentViewerRef } from './DocumentViewer';
import { generatePDF, printInvoice } from '../utils/pdfGenerator';
import { PrintSafeInvoice } from './PrintSafeInvoice';

// --- DEFAULTS ---
const DEFAULT_VENDOR = {
    name: "BizGenie Technologies Pvt Ltd",
    address: "123 Innovation Park, Cyber City, Bangalore - 560100",
    gstin: "29AAAAA0000A1Z5",
    phone: "+91 98765 43210",
    email: "accounts@bizgenie.ai"
};

const DEFAULT_DRAFT: InvoiceDraft = {
    invoiceNo: `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    vendor: DEFAULT_VENDOR,
    client: {
        name: "",
        address: "",
        gstin: ""
    },
    items: [
        { id: '1', description: "Professional Services", quantity: 1, rate: 0 }
    ],
    taxRate: 18,
    notes: "Thank you for your business. Payment terms: Net 15."
};

interface InvoiceGeneratorProps {
    vendorProfile?: VendorProfile | null;
}

export const InvoiceGenerator: React.FC<InvoiceGeneratorProps> = ({ vendorProfile }) => {
    const [formData, setFormData] = useState<InvoiceDraft>(DEFAULT_DRAFT);
    const [aiPrompt, setAiPrompt] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [showAiModal, setShowAiModal] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const viewerRef = useRef<DocumentViewerRef>(null);

    // Effect to load vendor profile into form when available
    useEffect(() => {
        if (vendorProfile) {
            setFormData(prev => ({
                ...prev,
                vendor: {
                    name: vendorProfile.name,
                    address: vendorProfile.address,
                    gstin: vendorProfile.gstin,
                    phone: vendorProfile.phone,
                    email: vendorProfile.email
                }
            }));
        }
    }, [vendorProfile]);

    // --- CALCULATIONS ---
    const calculateTotals = () => {
        const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
        const taxAmount = (subtotal * formData.taxRate) / 100;
        const total = subtotal + taxAmount;
        return { subtotal, taxAmount, total };
    };

    const { subtotal, taxAmount, total } = calculateTotals();

    // --- HANDLERS ---
    const handleInputChange = (section: keyof InvoiceDraft, field: string, value: any) => {
        if (section === 'vendor' || section === 'client') {
            setFormData(prev => ({
                ...prev,
                [section]: { ...prev[section as 'vendor' | 'client'], [field]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleItemChange = (id: string, field: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
        }));
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { id: Date.now().toString(), description: "", quantity: 1, rate: 0 }]
        }));
    };

    const removeItem = (id: string) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter(item => item.id !== id)
        }));
    };

    const handleAiGenerate = async () => {
        if (!aiPrompt.trim()) return;
        setIsGenerating(true);
        try {
            const result = await generateInvoiceDraft(aiPrompt);
            if (result) {
                setFormData(prev => ({
                    ...prev,
                    client: { ...prev.client, ...result.client },
                    items: result.items.map((i: any, idx: number) => ({ ...i, id: Date.now().toString() + idx })),
                    taxRate: result.taxRate ?? prev.taxRate,
                    notes: result.notes || prev.notes
                }));
                setShowAiModal(false);
                setAiPrompt("");
            }
        } catch (error) {
            console.error("AI Gen Failed", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsGeneratingPDF(true);
        try {
            // Try to use print-safe invoice first
            const printSafeElement = document.getElementById('invoice-preview-print-safe');
            const elementToUse = printSafeElement || viewerRef.current?.getDocumentElement();
            
            if (!elementToUse) {
                throw new Error('Invoice element not found. Make sure the invoice is rendered.');
            }

            // Generate PDF with proper filename
            const filename = `Invoice-${formData.invoiceNo}-${formData.date}.pdf`;
            await generatePDF(elementToUse, {
                filename,
                format: 'a4',
                orientation: 'portrait',
                scale: 2, // High quality
                quality: 1,
                dpi: 150
            });
        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('Failed to generate PDF. Please try again.');
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const handlePrint = async () => {
        // Use browser print with auto-fallback to PDF
        try {
            await printInvoice('invoice-preview-print-safe');
        } catch (error) {
            console.error('Print failed:', error);
            // Fallback to PDF download
            handleDownloadPDF();
        }
    };

    // --- UI COMPONENTS ---
    
    return (
        <div className="h-full flex flex-col xl:flex-row overflow-hidden bg-surface-50 dark:bg-surface-900">
            
            {/* === LEFT SIDE: EDITOR === */}
            <div className="w-full xl:w-[450px] 2xl:w-[500px] h-1/2 xl:h-full flex flex-col border-b xl:border-b-0 xl:border-r border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-800 overflow-y-auto print:hidden">
                {/* Header */}
                <div className="p-4 md:p-6 border-b border-surface-200 dark:border-surface-700 flex justify-between items-center sticky top-0 bg-surface-0 dark:bg-surface-800 z-10">
                    <div>
                        <h2 className="text-lg md:text-xl font-bold text-text-light-primary dark:text-white flex items-center gap-2">
                            <FileText className="text-primary-500" /> Invoice Gen
                        </h2>
                        <p className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary">Create, Edit & Download</p>
                    </div>
                    <button 
                        onClick={() => setShowAiModal(true)}
                        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-xl shadow-lg hover:opacity-90 transition text-sm font-medium"
                    >
                        <Wand2 size={16} /> Magic Fill
                    </button>
                </div>

                {/* Form Content */}
                <div className="p-4 md:p-6 space-y-6 md:space-y-8">
                    
                    {/* Invoice Meta */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary mb-1">Invoice #</label>
                            <input 
                                type="text" value={formData.invoiceNo} 
                                onChange={(e) => handleInputChange('invoiceNo', 'invoiceNo', e.target.value)}
                                className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary mb-1">Date</label>
                            <input 
                                type="date" value={formData.date}
                                onChange={(e) => handleInputChange('date', 'date', e.target.value)}
                                className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm"
                            />
                        </div>
                    </div>

                    {/* Client Details */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-text-light-primary dark:text-white flex items-center gap-2 border-b border-surface-100 dark:border-surface-700 pb-2">
                            <UserCircle size={16} /> Client Information
                        </h3>
                        <input 
                            placeholder="Client Name" 
                            value={formData.client.name}
                            onChange={(e) => handleInputChange('client', 'name', e.target.value)}
                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm"
                        />
                        <input 
                            placeholder="Client Address" 
                            value={formData.client.address}
                            onChange={(e) => handleInputChange('client', 'address', e.target.value)}
                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm"
                        />
                         <input 
                            placeholder="Client GSTIN (Optional)" 
                            value={formData.client.gstin}
                            onChange={(e) => handleInputChange('client', 'gstin', e.target.value)}
                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm font-mono"
                        />
                    </div>

                    {/* Items */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-text-light-primary dark:text-white flex items-center gap-2 border-b border-surface-100 dark:border-surface-700 pb-2">
                            <Briefcase size={16} /> Items & Services
                        </h3>
                        
                        <div className="space-y-2">
                            {formData.items.map((item, index) => (
                                <div key={item.id} className="flex gap-2 items-start group flex-wrap sm:flex-nowrap">
                                    <div className="w-full sm:flex-1 space-y-1">
                                        <input 
                                            placeholder="Description"
                                            value={item.description}
                                            onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm"
                                        />
                                    </div>
                                    <div className="w-20">
                                        <input 
                                            type="number" placeholder="Qty"
                                            value={item.quantity}
                                            onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value))}
                                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm text-right"
                                        />
                                    </div>
                                    <div className="w-24">
                                        <input 
                                            type="number" placeholder="Rate"
                                            value={item.rate}
                                            onChange={(e) => handleItemChange(item.id, 'rate', parseFloat(e.target.value))}
                                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm text-right"
                                        />
                                    </div>
                                    <button 
                                        onClick={() => removeItem(item.id)}
                                        className="p-2 text-text-light-muted hover:text-error-500 rounded-lg"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        
                        <button 
                            onClick={addItem}
                            className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline flex items-center gap-1"
                        >
                            <Plus size={14} /> Add Line Item
                        </button>
                    </div>

                    {/* Totals & Tax */}
                    <div className="bg-surface-50 dark:bg-surface-700/50 p-4 rounded-xl space-y-3">
                         <div className="flex justify-between items-center text-sm">
                             <span className="text-text-light-secondary dark:text-text-dark-secondary">Tax Rate (%)</span>
                             <input 
                                type="number" 
                                value={formData.taxRate}
                                onChange={(e) => handleInputChange('taxRate', 'taxRate', parseFloat(e.target.value))}
                                className="w-16 p-1 rounded border border-surface-200 dark:border-surface-600 text-right bg-white dark:bg-surface-800"
                             />
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="text-text-light-secondary dark:text-text-dark-secondary">Subtotal</span>
                             <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                         </div>
                         <div className="flex justify-between items-center text-sm">
                             <span className="text-text-light-secondary dark:text-text-dark-secondary">Tax Amount</span>
                             <span className="font-medium">₹{taxAmount.toFixed(2)}</span>
                         </div>
                         <div className="flex justify-between items-center text-lg font-bold border-t border-surface-200 dark:border-surface-600 pt-2">
                             <span>Total</span>
                             <span className="text-primary-600 dark:text-primary-400">₹{total.toFixed(2)}</span>
                         </div>
                    </div>

                    {/* Notes */}
                     <div>
                        <label className="block text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary mb-1">Notes / Terms</label>
                        <textarea 
                            value={formData.notes}
                            onChange={(e) => handleInputChange('notes', 'notes', e.target.value)}
                            className="w-full p-2 rounded-lg bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 text-sm h-20"
                        />
                    </div>
                </div>
            </div>

            {/* === RIGHT SIDE: PREVIEW === */}
            <div className="flex-1 relative print:hidden">
                <DocumentViewer
                    ref={viewerRef}
                    onDownload={handleDownloadPDF}
                    onPrint={handlePrint}
                    className="h-full"
                >
                    {/* A4 Page Container - Preview Version */}
                    <div 
                        id="invoice-preview"
                        className="bg-white text-black w-[210mm] min-h-[297mm] shadow-2xl p-[10mm] md:p-[15mm] flex flex-col print:hidden"
                        style={{ 
                            backgroundColor: 'white',
                            color: 'black'
                        }}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">INVOICE</h1>
                                <p className="text-sm text-gray-500">#{formData.invoiceNo}</p>
                            </div>
                            <div className="flex items-start gap-4 text-right">
                                {vendorProfile?.logoUrl && (
                                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                                        <img src={vendorProfile.logoUrl} alt="Vendor Logo" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="font-bold text-lg text-primary-600">{formData.vendor.name}</h3>
                                    <p className="text-xs text-gray-500 max-w-[200px] leading-relaxed ml-auto">{formData.vendor.address}</p>
                                    <p className="text-xs text-gray-500 mt-1">GSTIN: {formData.vendor.gstin}</p>
                                    <p className="text-xs text-gray-500">{formData.vendor.email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Bill To & Dates */}
                        <div className="flex justify-between mb-12">
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Bill To</p>
                                <h4 className="font-bold text-gray-900">{formData.client.name || "Client Name"}</h4>
                                <p className="text-sm text-gray-600 max-w-[200px] whitespace-pre-wrap">{formData.client.address || "Address"}</p>
                                {formData.client.gstin && <p className="text-sm text-gray-600 mt-1">GSTIN: {formData.client.gstin}</p>}
                            </div>
                            <div className="text-right space-y-1">
                                <div className="text-sm">
                                    <span className="text-gray-500">Date:</span>
                                    <span className="text-gray-900 font-medium ml-2">{formData.date}</span>
                                </div>
                                <div className="text-sm">
                                    <span className="text-gray-500">Due Date:</span>
                                    <span className="text-gray-900 font-medium ml-2">{formData.dueDate}</span>
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <table className="w-full mb-8">
                            <thead>
                                <tr className="border-b-2 border-gray-100">
                                    <th className="text-left py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Item Description</th>
                                    <th className="text-right py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Qty</th>
                                    <th className="text-right py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Rate</th>
                                    <th className="text-right py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-gray-700">
                                {formData.items.map((item) => (
                                    <tr key={item.id} className="border-b border-gray-50">
                                        <td className="py-4">{item.description || "Item Name"}</td>
                                        <td className="py-4 text-right">{item.quantity}</td>
                                        <td className="py-4 text-right">₹{item.rate.toLocaleString('en-IN')}</td>
                                        <td className="py-4 text-right font-medium">₹{(item.quantity * item.rate).toLocaleString('en-IN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Summary */}
                        <div className="flex justify-end mb-12">
                            <div className="w-64 space-y-2">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Tax ({formData.taxRate}%)</span>
                                    <span>₹{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
                                    <span>Total</span>
                                    <span className="text-primary-600">₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-auto pt-8 border-t border-gray-100">
                            <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Notes</h5>
                            <p className="text-sm text-gray-600 whitespace-pre-wrap">{formData.notes}</p>
                            
                            <div className="mt-8 text-center text-xs text-gray-400">
                                Generated via BizGenie.AI
                            </div>
                        </div>
                    </div>
                </DocumentViewer>
                
                {/* Print-Safe Invoice (Hidden, only for print/PDF) */}
                <div className="hidden print:block">
                    <PrintSafeInvoice
                        formData={formData}
                        vendorProfile={vendorProfile}
                        subtotal={subtotal}
                        taxAmount={taxAmount}
                        total={total}
                    />
                </div>
            </div>

            {/* AI Modal */}
            {showAiModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white dark:bg-surface-800 rounded-2xl shadow-2xl p-6 w-full max-w-lg border border-surface-200 dark:border-surface-700"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold flex items-center gap-2 text-text-light-primary dark:text-white">
                                <Wand2 className="text-primary-500" /> Magic Fill
                            </h3>
                            <button onClick={() => setShowAiModal(false)}><X size={20} className="text-text-light-muted" /></button>
                        </div>
                        <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary mb-4">
                            Describe your invoice in plain English. For example: <br/>
                            <span className="italic text-text-light-muted">"Bill TechCorp $500 for web design services and $200 for hosting."</span>
                        </p>
                        <textarea 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Type your prompt here..."
                            className="w-full h-32 p-3 rounded-xl bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 mb-4 text-sm focus:ring-2 focus:ring-primary-500 outline-none text-text-light-primary dark:text-white"
                        />
                        <div className="flex justify-end gap-3">
                            <button 
                                onClick={() => setShowAiModal(false)}
                                className="px-4 py-2 rounded-xl text-text-light-secondary hover:bg-surface-100 dark:hover:bg-surface-700"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAiGenerate}
                                disabled={isGenerating || !aiPrompt}
                                className="px-6 py-2 bg-gradient-to-r from-primary-600 to-secondary-600 hover:opacity-90 text-white rounded-xl shadow-lg disabled:opacity-50 flex items-center gap-2"
                            >
                                {isGenerating ? "Generating..." : "Generate Invoice"}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};
