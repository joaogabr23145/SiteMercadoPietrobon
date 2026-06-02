import { createClient } from '@supabase/supabase-js';
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  'https://oflbgvppcsiogutldjxi.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mbGJndnBwY3Npb2d1dGxkanhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxOTgxMTUsImV4cCI6MjA5NTc3NDExNX0.CLOxfBKJ9PYOX-SSC3h6nKfznQW-OGW2Rf19tL493E8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos do banco de dados
export type ValidationStatus = 'approved' | 'pending_analysis' | 'rejected';
export type StockStatus = 'in_stock' | 'out_of_stock' | 'low_stock';

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  image_url: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  image_url: string;
  offer_price: number | null;
  sale_price: number;
  current_stock: number;
  last_sale_date: string | null;
  last_purchase_date: string | null;
  validation_status: ValidationStatus;
  validation_notes: string;
  is_visible: boolean;
  is_featured: boolean;
  stock_status: StockStatus;
  created_at: string;
  updated_at: string;
}

export interface ProductInsert {
  name: string;
  slug: string;
  description?: string;
  category_id: string;
  image_url?: string;
  offer_price?: number | null;
  sale_price: number;
  current_stock?: number;
  last_sale_date?: string | null;
  last_purchase_date?: string | null;
  validation_status?: ValidationStatus;
  validation_notes?: string;
  is_visible?: boolean;
  is_featured?: boolean;
}
// src/lib/supabase.js
