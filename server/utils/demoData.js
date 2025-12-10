// Demo data for demo accounts
const DEMO_INVOICES = [
  {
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
  },
  {
    invoice_meta: {
      document_type: 'INVOICE',
      language: 'en',
      source_quality: 'DEMO',
      extraction_source: 'demo_seed',
      extraction_confidence: 100
    },
    supplier: {
      name: 'Steel & Co Traders',
      address: '78 Metal Market, Jamshedpur, Jharkhand 831001',
      gstin: '20PQRST7890K1Z2',
      phone: '+91-657-2345678'
    },
    customer: {
      name: 'Green Valley Construction',
      address: '12 MG Road, Bangalore, Karnataka 560001',
      gstin: '29XYZAB5678M1ZO'
    },
    invoice_details: {
      invoice_no: 'INV-2024-002',
      date: '2024-01-20',
      place_of_supply: 'Karnataka'
    },
    items: [
      {
        s_no: 1,
        date: '2024-01-20',
        description: 'TMT Bars 16mm',
        hsn_sac: '72142000',
        qty: 30,
        rate: 52000,
        amount: 1560000
      },
      {
        s_no: 2,
        date: '2024-01-20',
        description: 'Wire Mesh 10x10',
        hsn_sac: '73142900',
        qty: 200,
        rate: 450,
        amount: 90000
      }
    ],
    tax_summary: {
      subtotal: 1650000,
      sgst_rate: 9,
      cgst_rate: 9,
      sgst_amount: 148500,
      cgst_amount: 148500,
      total: 1947000,
      amount_in_words: 'Nineteen Lakh Forty Seven Thousand Only'
    },
    insights: {
      classification: 'Purchase - Construction Materials',
      is_tax_correct: 'YES',
      calculation_mismatch_notes: 'Verified',
      inventory_updates: [
        { item: 'TMT Bars 16mm', action: 'increase', quantity: 30 },
        { item: 'Wire Mesh 10x10', action: 'increase', quantity: 200 }
      ],
      business_advice: 'Good quality TMT bars. Regular supplier recommended.'
    }
  },
  {
    invoice_meta: {
      document_type: 'INVOICE',
      language: 'en',
      source_quality: 'DEMO',
      extraction_source: 'demo_seed',
      extraction_confidence: 100
    },
    supplier: {
      name: 'Hardware Junction',
      address: '23 Tool Street, Pune, Maharashtra 411001',
      gstin: '27UVWXY3456G1Z8',
      phone: '+91-20-2567890'
    },
    customer: {
      name: 'Green Valley Construction',
      address: '12 MG Road, Bangalore, Karnataka 560001',
      gstin: '29XYZAB5678M1ZO'
    },
    invoice_details: {
      invoice_no: 'INV-2024-003',
      date: '2024-02-01',
      place_of_supply: 'Karnataka'
    },
    items: [
      {
        s_no: 1,
        date: '2024-02-01',
        description: 'Power Tools Set',
        hsn_sac: '84672900',
        qty: 5,
        rate: 25000,
        amount: 125000
      },
      {
        s_no: 2,
        date: '2024-02-01',
        description: 'Safety Equipment',
        hsn_sac: '39269099',
        qty: 50,
        rate: 450,
        amount: 22500
      },
      {
        s_no: 3,
        date: '2024-02-01',
        description: 'Measuring Tools',
        hsn_sac: '90178090',
        qty: 20,
        rate: 1200,
        amount: 24000
      }
    ],
    tax_summary: {
      subtotal: 171500,
      sgst_rate: 9,
      cgst_rate: 9,
      sgst_amount: 15435,
      cgst_amount: 15435,
      total: 202370,
      amount_in_words: 'Two Lakh Two Thousand Three Hundred Seventy Only'
    },
    insights: {
      classification: 'Purchase - Tools & Equipment',
      is_tax_correct: 'YES',
      calculation_mismatch_notes: 'Verified',
      inventory_updates: [
        { item: 'Power Tools Set', action: 'increase', quantity: 5 },
        { item: 'Safety Equipment', action: 'increase', quantity: 50 },
        { item: 'Measuring Tools', action: 'increase', quantity: 20 }
      ],
      business_advice: 'Essential safety equipment purchased. Ensure regular replacement.'
    }
  }
];

const DEMO_INVENTORY = [
  {
    name: 'Cement 53 Grade',
    category: 'Raw Materials',
    quantity: 450,
    unit: 'bags',
    status: 'In Stock',
    lastUpdated: '2 days ago'
  },
  {
    name: 'Steel Rods 12mm',
    category: 'Raw Materials',
    quantity: 20,
    unit: 'tons',
    status: 'Low Stock',
    lastUpdated: '3 days ago'
  },
  {
    name: 'TMT Bars 16mm',
    category: 'Construction Materials',
    quantity: 30,
    unit: 'tons',
    status: 'In Stock',
    lastUpdated: '1 week ago'
  },
  {
    name: 'Red Bricks',
    category: 'Masonry',
    quantity: 8500,
    unit: 'pcs',
    status: 'Low Stock',
    lastUpdated: '5 days ago'
  },
  {
    name: 'Wire Mesh 10x10',
    category: 'Construction Materials',
    quantity: 180,
    unit: 'sheets',
    status: 'In Stock',
    lastUpdated: '1 week ago'
  },
  {
    name: 'Power Tools Set',
    category: 'Tools',
    quantity: 5,
    unit: 'sets',
    status: 'In Stock',
    lastUpdated: '2 weeks ago'
  },
  {
    name: 'Safety Equipment',
    category: 'Safety',
    quantity: 35,
    unit: 'sets',
    status: 'Low Stock',
    lastUpdated: '4 days ago'
  },
  {
    name: 'Paint (White)',
    category: 'Finishing',
    quantity: 0,
    unit: 'liters',
    status: 'Out of Stock',
    lastUpdated: '1 day ago'
  }
];

module.exports = {
  DEMO_INVOICES,
  DEMO_INVENTORY
};
