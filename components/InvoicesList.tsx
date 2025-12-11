import React, { useEffect, useState } from 'react';
import { InvoiceData } from '../types';
import { Loader2, FileText, Eye, Download, FileJson, FileSpreadsheet, X, Trash2 } from 'lucide-react';

interface InvoicesListProps {
  userId: string;
}

interface ApiInvoice extends InvoiceData {
  _id: string;
  createdAt?: string;
}

export const InvoicesList: React.FC<InvoicesListProps> = ({ userId }) => {
  const [invoices, setInvoices] = useState<ApiInvoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<ApiInvoice | null>(null);
  const [downloadMenuForId, setDownloadMenuForId] = useState<string | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const apiBase = 'http://localhost:5000';

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`${apiBase}/api/invoices?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch invoices (${res.status})`);
        }
        const data = await res.json();
        setInvoices(data);
      } catch (err: any) {
        console.error('Error fetching invoices:', err);
        setError(err.message || 'Failed to fetch invoices');
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchInvoices();
    }
  }, [userId]);

  return (
    <div className="h-full p-4 md:p-8 max-w-6xl mx-auto overflow-y-auto">
      <div className="mb-6 flex items-center gap-3">
        <div className="p-3 bg-surface-100 dark:bg-surface-800 rounded-2xl">
          <FileText className="h-6 w-6 text-primary-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-text-light-primary dark:text-white">Invoices</h2>
          <p className="text-sm text-text-light-tertiary dark:text-text-dark-tertiary">
            All invoices saved from the Invoice Extractor.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-10 text-text-light-muted dark:text-text-dark-muted">
          <Loader2 className="h-5 w-5 mr-2 animate-spin" /> Loading invoices...
        </div>
      )}

      {!isLoading && error && (
        <div className="mb-4 p-4 rounded-xl bg-error-50 dark:bg-error-900/10 border border-error-200 dark:border-error-500/30 text-error-700 dark:text-error-400 text-sm">
          {error}
        </div>
      )}

      {!isLoading && !error && invoices.length === 0 && (
        <div className="py-10 text-center text-text-light-muted dark:text-text-dark-muted text-sm">
          No invoices saved yet.
        </div>
      )}

      {!isLoading && !error && invoices.length > 0 && (
        <div className="bg-surface-0 dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface-50 dark:bg-surface-900/40">
                <tr className="text-left text-text-light-secondary dark:text-text-dark-secondary">
                  <th className="px-4 py-3 font-semibold">Invoice No</th>
                  <th className="px-4 py-3 font-semibold">Vendor</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr
                    key={inv._id}
                    className="border-t border-surface-100 dark:border-surface-700/80 hover:bg-surface-50 dark:hover:bg-surface-700/60 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-text-light-primary dark:text-white">
                      {inv.invoice_details?.invoice_no || '-'}
                    </td>
                    <td className="px-4 py-3 text-text-light-secondary dark:text-text-dark-secondary">
                      {inv.supplier?.name || '-'}
                    </td>
                    <td className="px-4 py-3 text-text-light-primary dark:text-white">
                      ₹{inv.tax_summary?.total?.toLocaleString?.('en-IN') ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-text-light-secondary dark:text-text-dark-secondary">
                      {inv.invoice_details?.date || '-'}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 font-medium">
                        Saved
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="inline-flex items-center px-3 py-1.5 rounded-lg border border-surface-200 dark:border-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-50 dark:hover:bg-surface-700 transition text-xs font-medium"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1.5" /> View
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setDownloadMenuForId(downloadMenuForId === inv._id ? null : inv._id)}
                            className="inline-flex items-center p-1.5 rounded-lg border border-surface-200 dark:border-surface-600 text-text-light-secondary dark:text-text-dark-secondary hover:bg-surface-50 dark:hover:bg-surface-700 transition"
                            aria-label="Download"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          {downloadMenuForId === inv._id && (
                            <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-surface-800 rounded-xl shadow-xl border border-surface-200 dark:border-surface-700 z-50">
                              <button
                                onClick={() => {
                                  window.open(`${apiBase}/api/invoices/${inv._id}/json`, '_blank');
                                  setDownloadMenuForId(null);
                                }}
                                className="w-full text-left px-4 py-3 text-sm hover:bg-surface-50 dark:hover:bg-surface-700 flex items-center gap-2 dark:text-white"
                              >
                                <FileJson size={16} /> JSON
                              </button>
                              <button
                                onClick={() => {
                                  window.open(`${apiBase}/api/invoices/${inv._id}/csv`, '_blank');
                                  setDownloadMenuForId(null);
                                }}
                                className="w-full text-left px-4 py-3 text-sm hover:bg-surface-50 dark:hover:bg-surface-700 flex items-center gap-2 dark:text-white"
                              >
                                <FileSpreadsheet size={16} /> CSV
                              </button>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={async () => {
                            if (!window.confirm('Delete this invoice? This action cannot be undone.')) return;
                            try {
                              setIsDeletingId(inv._id);
                              const res = await fetch(`${apiBase}/api/invoices/${inv._id}`, { method: 'DELETE' });
                              if (res.ok) {
                                // refresh list
                                const refreshed = await fetch(`${apiBase}/api/invoices?userId=${encodeURIComponent(userId)}`);
                                if (refreshed.ok) {
                                  const data = await refreshed.json();
                                  setInvoices(data);
                                }
                              } else {
                                console.error('Failed to delete invoice', await res.text());
                              }
                            } catch (err) {
                              console.error('Error deleting invoice', err);
                            } finally {
                              setIsDeletingId(null);
                            }
                          }}
                          disabled={isDeletingId === inv._id}
                          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-error-200 dark:border-error-700 text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/30 transition text-xs font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                          {isDeletingId === inv._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/30 dark:bg-black/50">
          <div className="w-full max-w-xl h-full bg-surface-0 dark:bg-surface-900 shadow-2xl border-l border-surface-200 dark:border-surface-700 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200 dark:border-surface-700">
              <div>
                <h3 className="text-lg font-bold text-text-light-primary dark:text-white">Invoice Details</h3>
                <p className="text-xs text-text-light-tertiary dark:text-text-dark-tertiary">
                  {selectedInvoice.invoice_details?.invoice_no || 'Untitled invoice'}
                </p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-text-light-secondary dark:text-text-dark-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-6 text-sm">
              <div>
                <h4 className="text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase mb-2">Summary</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] text-text-light-tertiary dark:text-text-dark-tertiary">Invoice No</p>
                    <p className="font-medium text-text-light-primary dark:text-white">
                      {selectedInvoice.invoice_details?.invoice_no || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-light-tertiary dark:text-text-dark-tertiary">Date</p>
                    <p className="font-medium text-text-light-primary dark:text-white">
                      {selectedInvoice.invoice_details?.date || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-light-tertiary dark:text-text-dark-tertiary">Supplier</p>
                    <p className="font-medium text-text-light-primary dark:text-white">
                      {selectedInvoice.supplier?.name || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-light-tertiary dark:text-text-dark-tertiary">Customer</p>
                    <p className="font-medium text-text-light-primary dark:text-white">
                      {selectedInvoice.customer?.name || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-text-light-tertiary dark:text-text-dark-tertiary">Total</p>
                    <p className="font-medium text-text-light-primary dark:text-white">
                      ₹{selectedInvoice.tax_summary?.total?.toLocaleString?.('en-IN') ?? '-'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase mb-2">Items</h4>
                <div className="rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-surface-50 dark:bg-surface-800/60">
                      <tr className="text-left text-text-light-secondary dark:text-text-dark-secondary">
                        <th className="px-3 py-2 font-semibold">Description</th>
                        <th className="px-3 py-2 font-semibold text-right">Qty</th>
                        <th className="px-3 py-2 font-semibold text-right">Rate</th>
                        <th className="px-3 py-2 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items?.map((item, idx) => (
                        <tr key={idx} className="border-t border-surface-100 dark:border-surface-700/70">
                          <td className="px-3 py-2 text-text-light-primary dark:text-white">{item.description}</td>
                          <td className="px-3 py-2 text-right">{item.qty}</td>
                          <td className="px-3 py-2 text-right">{item.rate}</td>
                          <td className="px-3 py-2 text-right">{item.amount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-text-light-tertiary dark:text-text-dark-tertiary uppercase mb-2">Raw JSON</h4>
                <pre className="w-full max-h-64 overflow-auto text-[11px] bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-xl p-3 text-text-light-secondary dark:text-text-dark-secondary whitespace-pre-wrap">
                  {JSON.stringify(selectedInvoice, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
