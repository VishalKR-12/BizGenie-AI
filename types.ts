
export enum ViewState {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  DASHBOARD = 'DASHBOARD',
  INVOICE = 'INVOICE',
  INVOICES = 'INVOICES',
  GENERATOR = 'GENERATOR',
  INVENTORY = 'INVENTORY',
  INSIGHTS = 'INSIGHTS',
  PROFILE = 'PROFILE',
  SETTINGS = 'SETTINGS',
}

export type Theme = 'light' | 'dark';

export interface AuthResponse {
  auth_status?: "SUCCESS" | "AUTH_INVALID";
  signup_status?: "SUCCESS" | "FAILURE";
  user_id?: string;
  business_id?: string;
  business_profile_created?: boolean;
}

export interface VendorProfile {
  name: string;
  gstin: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
}

export interface DashboardStats {
  total_invoices: number;
  monthly_revenue: number;
  top_items: { name: string; value: number }[];
  pending_payments: number;
  expense_summary: { category: string; amount: number }[];
  inventory_alerts: string[];
}

export interface DashboardResponse {
  dashboard_stats: DashboardStats;
}

export interface InvoiceItem {
  s_no: string | number;
  date: string;
  description: string;
  hsn_sac: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface InvoiceData {
  invoice_meta: {
    document_type: string;
    language: string;
    source_quality: string;
    extraction_source?: string;
    extraction_confidence?: number;
  };
  supplier: {
    name: string;
    address: string;
    gstin: string;
    phone: string;
  };
  customer: {
    name: string;
    address: string;
    gstin: string;
  };
  invoice_details: {
    invoice_no: string;
    date: string;
    place_of_supply: string;
  };
  items: InvoiceItem[];
  tax_summary: {
    subtotal: number;
    sgst_rate: number;
    cgst_rate: number;
    sgst_amount: number;
    cgst_amount: number;
    total: number;
    amount_in_words: string;
  };
  insights: {
    classification: string;
    is_tax_correct: string;
    calculation_mismatch_notes: string;
    inventory_updates: { item: string; action: string; quantity: number }[];
    business_advice: string;
  };
}

// New Interface for the Generator
export interface InvoiceDraft {
  invoiceNo: string;
  date: string;
  dueDate: string;
  vendor: {
    name: string;
    address: string;
    gstin: string;
    phone: string;
    email: string;
  };
  client: {
    name: string;
    address: string;
    gstin: string;
  };
  items: {
    id: string;
    description: string;
    quantity: number;
    rate: number;
  }[];
  taxRate: number; // Percentage
  notes: string;
}

export interface InventoryUpdate {
  item: string;
  action: string;
  quantity: number;
}

export interface InsightsResponse {
  business_insights: string;
}
