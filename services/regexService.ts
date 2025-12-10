import { InvoiceData, InvoiceItem } from '../types';

/**
 * BACKUP INVOICE EXTRACTOR (REGEX ENGINE)
 * 
 * This service provides a deterministic fallback for extracting invoice details
 * from raw text when the AI service is unavailable or when processing 
 * simple text-based receipt dumps.
 */

// Regex Patterns
const PATTERNS = {
  DATE: /(\d{4}-\d{2}-\d{2})|(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/i,
  GSTIN: /\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}/,
  AMOUNT: /(?:Total|Grand Total|Amount|Net Payable)[\s:\-]*[₹$]?\s*([\d,]+\.?\d{0,2})/i,
  INVOICE_NO: /(?:Invoice|Bill|Receipt)\s*(?:No|#)?[\s:\-]*([A-Za-z0-9\-\/]+)/i,
  PHONE: /(?:Phone|Mob|Tel|Contact)[\s:\-]*([+\d\s\-]{10,})/i,
  SUPPLIER_KEYWORDS: /(?:M\/s|Store|Traders|Enterprises|Solutions|Pvt Ltd|Ltd)/i
};

export const extractInvoiceWithRegex = (text: string): InvoiceData => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l);
  
  // 1. Extract Meta Data
  const dateMatch = text.match(PATTERNS.DATE);
  const invoiceNoMatch = text.match(PATTERNS.INVOICE_NO);
  const totalMatch = text.match(PATTERNS.AMOUNT);
  const gstinMatch = text.match(PATTERNS.GSTIN);
  const phoneMatch = text.match(PATTERNS.PHONE);

  // 2. Guess Supplier Name (First line usually, or line with keyword)
  let supplierName = "Unknown Supplier";
  const supplierLine = lines.find(line => PATTERNS.SUPPLIER_KEYWORDS.test(line));
  if (supplierLine) supplierName = supplierLine;
  else if (lines.length > 0) supplierName = lines[0]; // Fallback to first line

  // 3. Parse Items (Heuristic: Look for lines with numbers at the end)
  const items: InvoiceItem[] = [];
  
  // Exclude lines that look like totals or dates only
  const itemLines = lines.filter(line => {
    // Basic check: Line ends with a number (price) and has text before it
    const isTotalLine = PATTERNS.AMOUNT.test(line);
    const hasNumberAtEnd = /[a-z]+.*[\d]+(\.\d{2})?$/i.test(line);
    return hasNumberAtEnd && !isTotalLine;
  });

  itemLines.slice(0, 5).forEach((line, index) => {
    // Simple heuristic parser for "Item Name ... Price"
    const parts = line.split(/\s+/);
    const lastPart = parts[parts.length - 1];
    const price = parseFloat(lastPart.replace(/,/g, ''));
    
    if (!isNaN(price)) {
      items.push({
        s_no: index + 1,
        date: dateMatch ? dateMatch[0] : new Date().toISOString().split('T')[0],
        description: parts.slice(0, -1).join(' ') || "Unidentified Item",
        hsn_sac: "N/A",
        qty: 1, // Defaulting to 1 for regex fallback
        rate: price,
        amount: price
      });
    }
  });

  // 4. Calculate Totals
  const totalAmount = totalMatch ? parseFloat(totalMatch[1].replace(/,/g, '')) : items.reduce((sum, item) => sum + item.amount, 0);

  // 5. Confidence scoring (simple heuristic)
  let confidence = 50;
  const signals = [
    !!invoiceNoMatch,
    !!dateMatch,
    !!gstinMatch,
    items.length > 0,
    !!totalMatch,
    supplierName !== "Unknown Supplier"
  ];
  const gained = signals.reduce((acc, s) => acc + (s ? 8 : 0), 0);
  confidence = Math.min(95, confidence + gained);

  // 6. Construct Response
  return {
    invoice_meta: {
      document_type: "INVOICE",
      language: "en",
      source_quality: "TEXT_RAW",
      extraction_source: "regex",
      extraction_confidence: confidence
    },
    supplier: {
      name: supplierName,
      address: "Extracted from text dump",
      gstin: gstinMatch ? gstinMatch[0] : "Not Found",
      phone: phoneMatch ? phoneMatch[1].trim() : "Not Found"
    },
    customer: {
      name: "Cash Customer", // Default for text dumps
      address: "N/A",
      gstin: "N/A"
    },
    invoice_details: {
      invoice_no: invoiceNoMatch ? invoiceNoMatch[1] : "DRAFT-001",
      date: dateMatch ? dateMatch[0] : new Date().toISOString().split('T')[0],
      place_of_supply: "State Code 33" 
    },
    items: items.length > 0 ? items : [{
        s_no: 1,
        date: new Date().toISOString().split('T')[0],
        description: "General Service / Goods (Regex Fallback)",
        hsn_sac: "99",
        qty: 1,
        rate: totalAmount,
        amount: totalAmount
    }],
    tax_summary: {
      subtotal: totalAmount,
      sgst_rate: 0,
      cgst_rate: 0,
      sgst_amount: 0,
      cgst_amount: 0,
      total: totalAmount,
      amount_in_words: "Calculated from text source"
    },
    insights: {
      classification: "Operational Expense",
      is_tax_correct: "UNKNOWN",
      calculation_mismatch_notes: "Regex extraction does not validate tax logic.",
      inventory_updates: items.map(i => ({
          item: i.description,
          action: "increase",
          quantity: i.qty
      })),
      business_advice: "Data extracted via Backup Regex Engine. Please verify values manually against the original receipt."
    }
  };
};