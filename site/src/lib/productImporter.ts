import { supabase, ProductInsert, Category } from './supabase';
import { validateProduct, generateSlug, determineSubcategory } from './productValidation';

export interface RawProductData {
  descricao: string;
  oferta?: string | number | null;
  venda: string | number;
  estAtual: string | number;
  dtaVenda?: string | null;
  dtaCompra?: string | null;
}

export interface ImportResult {
  total: number;
  approved: number;
  pendingAnalysis: number;
  rejected: number;
  errors: Array<{ productName: string; error: string }>;
  details: Array<{
    name: string;
    status: 'approved' | 'pending_analysis' | 'rejected';
    notes: string;
    category: string;
  }>;
}

// ─── Chama a API Route (usa service_role no servidor — ignora RLS) ─────────
async function serverInsert(product: ProductInsert): Promise<{ id?: string; error?: string }> {
  const res = await fetch('/api/import-produtos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'insert_product', payload: product }),
  });
  return res.json();
}

async function serverUpdate(id: string, updates: Record<string, unknown>): Promise<{ error?: string }> {
  const res = await fetch('/api/import-produtos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'update_product', payload: { id, ...updates } }),
  });
  return res.json();
}

async function serverDelete(id: string): Promise<{ error?: string }> {
  const res = await fetch('/api/import-produtos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete_product', payload: { id } }),
  });
  return res.json();
}

// ─── Cache de categorias ──────────────────────────────────────────────────────
let categoriesCache: Category[] | null = null;

async function loadCategories(): Promise<Category[]> {
  if (categoriesCache) return categoriesCache;
  // SELECT é público (anon) — não precisa de service_role
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true);
  if (error) throw new Error(`Erro ao carregar categorias: ${error.message}`);
  categoriesCache = data || [];
  return categoriesCache;
}

async function findCategoryId(mainCategory: string, productName: string): Promise<string | null> {
  const categories = await loadCategories();
  const subcategorySlug = determineSubcategory(productName, mainCategory);
  if (subcategorySlug) {
    const sub = categories.find(c => c.slug === subcategorySlug);
    if (sub) return sub.id;
  }
  const main = categories.find(c => c.slug === mainCategory);
  return main?.id || null;
}

async function fetchProductImage(productName: string, category: string): Promise<string> {
  const fallbacks: Record<string, string> = {
    acougue: '/categorias/acougue.png',
    bebidas: '/categorias/bebidas.png',
    mercearia: '/categorias/mercearia.png',
    'frios-laticinios': '/categorias/frios.png',
    perfumaria: '/categorias/perfumaria.png',
  };

  try {
    const apiKey = 'AIzaSyC94jynM5MErCp3Rd2Da4hqYZ5VS0mAsY4';
    const cx = 'c16790bf1b6284e93';
    const query = encodeURIComponent(`${productName} produto supermercado`);
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${query}&searchType=image&num=1&imgSize=medium&safe=active`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.items?.[0]?.link) return data.items[0].link;
  } catch {
    // silencia erro de imagem
  }

  return fallbacks[category] || '/public.png';
}

function parseBrazilianDate(dateString: string | null | undefined): string | null {
  if (!dateString) return null;
  const parts = dateString.split('/');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return dateString;
}

// ─── Importação principal ─────────────────────────────────────────────────────
export async function importProducts(
  productsData: RawProductData[],
  mainCategory: string
): Promise<ImportResult> {
  const result: ImportResult = {
    total: productsData.length,
    approved: 0,
    pendingAnalysis: 0,
    rejected: 0,
    errors: [],
    details: [],
  };

  for (const productData of productsData) {
    try {
      const validation = validateProduct(productData);

      if (validation.validationStatus === 'rejected') {
        result.rejected++;
        result.details.push({
          name: productData.descricao,
          status: 'rejected',
          notes: validation.validationNotes,
          category: mainCategory,
        });
        continue;
      }

      const categoryId = await findCategoryId(mainCategory, productData.descricao);
      if (!categoryId) {
        result.errors.push({ productName: productData.descricao, error: 'Categoria não encontrada' });
        continue;
      }

      const slug = generateSlug(productData.descricao);

      const productInsert: ProductInsert = {
        name: productData.descricao,
        slug,
        description: productData.descricao,
        category_id: categoryId,
        image_url: await fetchProductImage(productData.descricao, mainCategory),
        offer_price: validation.offerPrice,
        sale_price: validation.salePrice,
        current_stock: validation.currentStock,
        last_sale_date: parseBrazilianDate(productData.dtaVenda),
        last_purchase_date: parseBrazilianDate(productData.dtaCompra),
        validation_status: validation.validationStatus,
        validation_notes: validation.validationNotes,
        is_visible: validation.validationStatus === 'approved' && validation.currentStock > 0,
        is_featured: validation.offerPrice !== null && validation.validationStatus === 'approved',
      };

      // ← Usa API Route (service_role) em vez de chamar Supabase direto
      const { error } = await serverInsert(productInsert);

      if (error) {
        result.errors.push({ productName: productData.descricao, error });
        continue;
      }

      if (validation.validationStatus === 'approved') result.approved++;
      else if (validation.validationStatus === 'pending_analysis') result.pendingAnalysis++;

      result.details.push({
        name: productData.descricao,
        status: validation.validationStatus,
        notes: validation.validationNotes,
        category: mainCategory,
      });

    } catch (error) {
      result.errors.push({
        productName: productData.descricao,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    }
  }

  return result;
}

// ─── Funções de staff (aprovação/rejeição) ────────────────────────────────────
export async function getProductsPendingAnalysis() {
  const res = await fetch('/api/import-produtos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'get_pending', payload: {} }),
  });
  const { data, error } = await res.json();
  if (error) throw new Error(error);
  return data;
}

export async function approveProduct(productId: string, notes?: string) {
  const { error } = await serverUpdate(productId, {
    validation_status: 'approved',
    is_visible: true,
    validation_notes: notes || 'Produto aprovado manualmente pelo staff',
  });
  if (error) throw new Error(error);
  return true;
}

export async function rejectProduct(productId: string, reason: string) {
  const { error } = await serverUpdate(productId, {
    validation_status: 'rejected',
    is_visible: false,
    validation_notes: reason,
  });
  if (error) throw new Error(error);
  return true;
}