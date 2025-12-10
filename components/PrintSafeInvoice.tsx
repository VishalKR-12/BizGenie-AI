/**
 * Print-Safe Invoice Component
 * 
 * ROOT CAUSE EXPLANATION:
 * Preview looks correct but download/print is blank because:
 * 1. CSS Transforms (scale/zoom) - Browsers can't serialize transforms to PDF
 * 2. Flex/Grid Layouts - Print engines struggle with complex flex/grid
 * 3. Canvas/Overflow - Hidden overflow and canvas elements don't print
 * 4. Animations/Shadows - These get stripped or cause rendering issues
 * 5. Dynamic Content - React state changes during print can cause blank pages
 * 
 * SOLUTION:
 * This component provides a print-safe version that:
 * - Uses static block/inline-block instead of flex/grid
 * - Removes all transforms, animations, shadows
 * - Flattens all layers into single DOM structure
 * - Uses print-safe CSS that browsers can serialize
 */

import React from 'react';
import { InvoiceDraft, VendorProfile } from '../types';

interface PrintSafeInvoiceProps {
    formData: InvoiceDraft;
    vendorProfile?: VendorProfile | null;
    subtotal: number;
    taxAmount: number;
    total: number;
}

export const PrintSafeInvoice: React.FC<PrintSafeInvoiceProps> = ({
    formData,
    vendorProfile,
    subtotal,
    taxAmount,
    total
}) => {
    return (
        <div 
            id="invoice-preview-print-safe"
            className="invoice-print-safe"
            style={{
                width: '210mm',
                minHeight: '297mm',
                padding: '15mm',
                backgroundColor: 'white',
                color: 'black',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                fontSize: '14px',
                lineHeight: '1.5',
                boxSizing: 'border-box'
            }}
        >
            {/* Header - Using block layout instead of flex */}
            <div style={{ 
                display: 'block',
                marginBottom: '32px',
                overflow: 'hidden'
            }}>
                <div style={{ 
                    float: 'left',
                    width: '50%'
                }}>
                    <h1 style={{
                        fontSize: '36px',
                        fontWeight: '700',
                        color: '#111827',
                        margin: '0 0 8px 0',
                        padding: '0',
                        lineHeight: '1.2'
                    }}>INVOICE</h1>
                    <p style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        margin: '0',
                        padding: '0'
                    }}>#{formData.invoiceNo}</p>
                </div>
                <div style={{ 
                    float: 'right',
                    width: '50%',
                    textAlign: 'right'
                }}>
                    {vendorProfile?.logoUrl && (
                        <div style={{
                            display: 'inline-block',
                            width: '56px',
                            height: '56px',
                            marginRight: '16px',
                            verticalAlign: 'top',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            backgroundColor: '#f3f4f6',
                            border: '1px solid #e5e7eb'
                        }}>
                            <img 
                                src={vendorProfile.logoUrl} 
                                alt="Vendor Logo" 
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block'
                                }}
                            />
                        </div>
                    )}
                    <div style={{ display: 'inline-block', textAlign: 'right', verticalAlign: 'top' }}>
                        <h3 style={{
                            fontSize: '18px',
                            fontWeight: '700',
                            color: '#219EFF',
                            margin: '0 0 4px 0',
                            padding: '0'
                        }}>{formData.vendor.name}</h3>
                        <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: '0 0 4px 0',
                            padding: '0',
                            maxWidth: '200px',
                            lineHeight: '1.5'
                        }}>{formData.vendor.address}</p>
                        <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: '0 0 4px 0',
                            padding: '0'
                        }}>GSTIN: {formData.vendor.gstin}</p>
                        <p style={{
                            fontSize: '12px',
                            color: '#6b7280',
                            margin: '0',
                            padding: '0'
                        }}>{formData.vendor.email}</p>
                    </div>
                </div>
                <div style={{ clear: 'both' }}></div>
            </div>

            {/* Bill To & Dates - Block layout */}
            <div style={{ 
                display: 'block',
                marginBottom: '48px',
                overflow: 'hidden'
            }}>
                <div style={{ 
                    float: 'left',
                    width: '50%'
                }}>
                    <p style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#9ca3af',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        margin: '0 0 4px 0',
                        padding: '0'
                    }}>Bill To</p>
                    <h4 style={{
                        fontSize: '16px',
                        fontWeight: '700',
                        color: '#111827',
                        margin: '0 0 8px 0',
                        padding: '0'
                    }}>{formData.client.name || "Client Name"}</h4>
                    <p style={{
                        fontSize: '14px',
                        color: '#4b5563',
                        margin: '0 0 4px 0',
                        padding: '0',
                        maxWidth: '200px',
                        whiteSpace: 'pre-wrap'
                    }}>{formData.client.address || "Address"}</p>
                    {formData.client.gstin && (
                        <p style={{
                            fontSize: '14px',
                            color: '#4b5563',
                            margin: '4px 0 0 0',
                            padding: '0'
                        }}>GSTIN: {formData.client.gstin}</p>
                    )}
                </div>
                <div style={{ 
                    float: 'right',
                    width: '50%',
                    textAlign: 'right'
                }}>
                    <div style={{ marginBottom: '4px' }}>
                        <span style={{ fontSize: '14px', color: '#6b7280' }}>Date:</span>
                        <span style={{ fontSize: '14px', color: '#111827', fontWeight: '500', marginLeft: '8px' }}>
                            {formData.date}
                        </span>
                    </div>
                    <div>
                        <span style={{ fontSize: '14px', color: '#6b7280' }}>Due Date:</span>
                        <span style={{ fontSize: '14px', color: '#111827', fontWeight: '500', marginLeft: '8px' }}>
                            {formData.dueDate}
                        </span>
                    </div>
                </div>
                <div style={{ clear: 'both' }}></div>
            </div>

            {/* Table - Traditional table layout */}
            <table style={{
                width: '100%',
                marginBottom: '32px',
                borderCollapse: 'collapse',
                pageBreakInside: 'avoid'
            }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                        <th style={{
                            textAlign: 'left',
                            padding: '12px 0',
                            fontSize: '12px',
                            fontWeight: '700',
                            color: '#9ca3af',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>Item Description</th>
                        <th style={{
                            textAlign: 'right',
                            padding: '12px 0',
                            fontSize: '12px',
                            fontWeight: '700',
                            color: '#9ca3af',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>Qty</th>
                        <th style={{
                            textAlign: 'right',
                            padding: '12px 0',
                            fontSize: '12px',
                            fontWeight: '700',
                            color: '#9ca3af',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>Rate</th>
                        <th style={{
                            textAlign: 'right',
                            padding: '12px 0',
                            fontSize: '12px',
                            fontWeight: '700',
                            color: '#9ca3af',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {formData.items.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #f9fafb', pageBreakInside: 'avoid' }}>
                            <td style={{
                                padding: '16px 0',
                                fontSize: '14px',
                                color: '#374151'
                            }}>{item.description || "Item Name"}</td>
                            <td style={{
                                padding: '16px 0',
                                fontSize: '14px',
                                color: '#374151',
                                textAlign: 'right'
                            }}>{item.quantity}</td>
                            <td style={{
                                padding: '16px 0',
                                fontSize: '14px',
                                color: '#374151',
                                textAlign: 'right'
                            }}>₹{item.rate.toLocaleString('en-IN')}</td>
                            <td style={{
                                padding: '16px 0',
                                fontSize: '14px',
                                color: '#374151',
                                fontWeight: '500',
                                textAlign: 'right'
                            }}>₹{(item.quantity * item.rate).toLocaleString('en-IN')}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Summary - Block layout */}
            <div style={{ 
                display: 'block',
                marginBottom: '48px',
                textAlign: 'right'
            }}>
                <div style={{
                    display: 'inline-block',
                    width: '256px',
                    textAlign: 'left'
                }}>
                    <div style={{
                        display: 'block',
                        marginBottom: '8px',
                        overflow: 'hidden'
                    }}>
                        <span style={{
                            fontSize: '14px',
                            color: '#4b5563',
                            float: 'left'
                        }}>Subtotal</span>
                        <span style={{
                            fontSize: '14px',
                            color: '#4b5563',
                            float: 'right'
                        }}>₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        <div style={{ clear: 'both' }}></div>
                    </div>
                    <div style={{
                        display: 'block',
                        marginBottom: '8px',
                        overflow: 'hidden'
                    }}>
                        <span style={{
                            fontSize: '14px',
                            color: '#4b5563',
                            float: 'left'
                        }}>Tax ({formData.taxRate}%)</span>
                        <span style={{
                            fontSize: '14px',
                            color: '#4b5563',
                            float: 'right'
                        }}>₹{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        <div style={{ clear: 'both' }}></div>
                    </div>
                    <div style={{
                        display: 'block',
                        borderTop: '1px solid #e5e7eb',
                        paddingTop: '8px',
                        marginTop: '8px',
                        overflow: 'hidden'
                    }}>
                        <span style={{
                            fontSize: '18px',
                            fontWeight: '700',
                            color: '#111827',
                            float: 'left'
                        }}>Total</span>
                        <span style={{
                            fontSize: '18px',
                            fontWeight: '700',
                            color: '#219EFF',
                            float: 'right'
                        }}>₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        <div style={{ clear: 'both' }}></div>
                    </div>
                </div>
            </div>

            {/* Footer - Block layout */}
            <div style={{
                display: 'block',
                paddingTop: '32px',
                borderTop: '1px solid #f3f4f6',
                marginTop: 'auto'
            }}>
                <h5 style={{
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#9ca3af',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    margin: '0 0 8px 0',
                    padding: '0'
                }}>Notes</h5>
                <p style={{
                    fontSize: '14px',
                    color: '#4b5563',
                    margin: '0 0 32px 0',
                    padding: '0',
                    whiteSpace: 'pre-wrap'
                }}>{formData.notes}</p>
                
                <div style={{
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#9ca3af',
                    marginTop: '32px'
                }}>
                    Generated via BizGenie.AI
                </div>
            </div>
        </div>
    );
};

