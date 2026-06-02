'use client';

import { useState, useEffect } from 'react';
import { supabase, Product, Category } from '@/lib/supabase';
import { approveProduct, rejectProduct } from '@/lib/productImporter';

type ModalType = 'approve' | 'reject' | 'success' | 'error' | null;

interface ModalState {
  type: ModalType;
  productId?: string;
  message?: string;
}

export default function ProductsAnalysisPage() {
  const [products, setProducts] = useState<(Product & { categories: Category })[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ role: string } | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending_analysis' | 'out_of_stock'>('pending_analysis');
  const [modal, setModal] = useState<ModalState>({ type: null });
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const savedUser = localStorage.getItem('@pietrobon:user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      if (userData.role !== 'staff' && userData.role !== 'adm') {
        window.location.href = '/';
      }
    } else {
      window.location.href = '/';
    }
  }, []);

  useEffect(() => {
    if (user) fetchProducts();
  }, [user, filter]);

  async function fetchProducts() {
    try {
      setLoading(true);
      let query = supabase
        .from('products')
        .select(`*, categories (id, name, slug, parent_id)`)
        .order('created_at', { ascending: false });

      if (filter === 'pending_analysis') query = query.eq('validation_status', 'pending_analysis');
      else if (filter === 'out_of_stock') query = query.eq('stock_status', 'out_of_stock');

      const { data, error } = await query;
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    } finally {
      setLoading(false);
    }
  }

  async function confirmApprove() {
    if (!modal.productId) return;
    try {
      await approveProduct(modal.productId, 'Produto aprovado manualmente - voltou para venda');
      setModal({ type: 'success', message: 'Produto aprovado com sucesso! Ele já está visível para os clientes.' });
      fetchProducts();
    } catch {
      setModal({ type: 'error', message: 'Erro ao aprovar o produto. Tente novamente.' });
    }
  }

  async function confirmReject() {
    if (!modal.productId || !rejectReason.trim()) return;
    try {
      await rejectProduct(modal.productId, rejectReason);
      setRejectReason('');
      setModal({ type: 'success', message: 'Produto rejeitado com sucesso.' });
      fetchProducts();
    } catch {
      setModal({ type: 'error', message: 'Erro ao rejeitar o produto. Tente novamente.' });
    }
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR');
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'pending_analysis': return 'bg-amber-500 text-white';
      case 'approved': return 'bg-green-500 text-white';
      case 'rejected': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  }

  function getStockBadge(status: string) {
    switch (status) {
      case 'out_of_stock': return 'bg-red-100 text-red-800 border border-red-300';
      case 'low_stock': return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
      case 'in_stock': return 'bg-green-100 text-green-800 border border-green-300';
      default: return 'bg-gray-100 text-gray-800 border border-gray-300';
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Verificando permissões...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modal overlay */}
      {modal.type && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>

          {/* Aprovar */}
          {modal.type === 'approve' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">✅</span>
                  <h2 className="text-xl font-bold text-white">Aprovar Produto</h2>
                </div>
              </div>
              <div className="px-6 py-6">
                <p className="text-gray-700 text-base mb-6">
                  Deseja aprovar este produto? Ele ficará <span className="font-semibold text-orange-600">visível para os clientes</span> imediatamente.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setModal({ type: null })}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmApprove}
                    className="px-5 py-2.5 rounded-xl text-white font-bold transition"
                    style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
                  >
                    Sim, Aprovar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Rejeitar */}
          {modal.type === 'reject' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }} className="px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">❌</span>
                  <h2 className="text-xl font-bold text-white">Rejeitar Produto</h2>
                </div>
              </div>
              <div className="px-6 py-6">
                <p className="text-gray-700 text-base mb-4">Informe o motivo da rejeição:</p>
                <textarea
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Ex: produto descontinuado, preço incorreto..."
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                  rows={3}
                />
                <div className="flex gap-3 justify-end mt-4">
                  <button
                    onClick={() => { setModal({ type: null }); setRejectReason(''); }}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={confirmReject}
                    disabled={!rejectReason.trim()}
                    className="px-5 py-2.5 rounded-xl text-white font-bold transition disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}
                  >
                    Rejeitar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sucesso */}
          {modal.type === 'success' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-5 text-center">
                <span className="text-4xl">🎉</span>
              </div>
              <div className="px-6 py-6 text-center">
                <p className="text-gray-800 font-semibold text-base mb-5">{modal.message}</p>
                <button
                  onClick={() => setModal({ type: null })}
                  className="px-8 py-2.5 rounded-xl text-white font-bold transition"
                  style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
                >
                  OK
                </button>
              </div>
            </div>
          )}

          {/* Erro */}
          {modal.type === 'error' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }} className="px-6 py-5 text-center">
                <span className="text-4xl">⚠️</span>
              </div>
              <div className="px-6 py-6 text-center">
                <p className="text-gray-800 font-semibold text-base mb-5">{modal.message}</p>
                <button
                  onClick={() => setModal({ type: null })}
                  className="px-8 py-2.5 rounded-xl text-white font-bold transition"
                  style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navbar */}
      <nav className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <div className="flex items-center gap-2.5 cursor-pointer flex-shrink-0" onClick={() => window.location.href = '/'}>
            <span className="text-2xl font-bold text-orange-600">Pietrobon</span>
          </div>
          <div className="ml-auto">
            <button
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition"
            >
              Voltar para Início
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Produtos Em Análise</h1>
          <p className="text-gray-600">Produtos que estão sem estoque mas tiveram movimentação recente e aguardam reposição</p>
        </div>

        {/* Filtros */}
        <div className="mb-6 bg-white p-4 rounded-lg shadow">
          <div className="flex flex-wrap gap-3">
            {(['pending_analysis', 'out_of_stock', 'all'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-medium transition ${filter === f ? 'text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                style={filter === f ? { background: 'linear-gradient(135deg, #ea580c, #f97316)' } : {}}
              >
                {f === 'pending_analysis' ? 'Em Análise' : f === 'out_of_stock' ? 'Sem Estoque' : 'Todos'}
              </button>
            ))}
          </div>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 mb-1">Total Encontrado</p>
            <p className="text-3xl font-bold text-gray-900">{products.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 mb-1">Em Análise</p>
            <p className="text-3xl font-bold text-amber-600">
              {products.filter(p => p.validation_status === 'pending_analysis').length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 mb-1">Sem Estoque</p>
            <p className="text-3xl font-bold text-red-600">
              {products.filter(p => p.stock_status === 'out_of_stock').length}
            </p>
          </div>
        </div>

        {/* Lista */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando produtos...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 mb-4">Nenhum produto encontrado nesta categoria</p>
            <button onClick={() => setFilter('all')} className="text-orange-600 hover:text-orange-800 font-medium">
              Ver todos os produtos
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Produto', 'Categoria', 'Status', 'Estoque', 'Preço', 'Última Venda', 'Última Compra', 'Ações'].map(h => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-orange-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {product.image_url && (
                            <img src={product.image_url} alt={product.name} className="w-10 h-10 rounded object-cover mr-3" />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.validation_notes}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">{product.categories?.name || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusBadge(product.validation_status)}`}>
                          {product.validation_status === 'pending_analysis' && 'Em Análise'}
                          {product.validation_status === 'approved' && 'Aprovado'}
                          {product.validation_status === 'rejected' && 'Rejeitado'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded border ${getStockBadge(product.stock_status)}`}>
                          {product.stock_status === 'out_of_stock' && 'Sem Estoque'}
                          {product.stock_status === 'low_stock' && 'Estoque Baixo'}
                          {product.stock_status === 'in_stock' && 'Em Estoque'}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">Atual: {product.current_stock}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">R$ {product.sale_price.toFixed(2)}</p>
                        {product.offer_price && product.offer_price > 0 && (
                          <p className="text-xs text-green-600">Oferta: R$ {product.offer_price.toFixed(2)}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(product.last_sale_date)}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(product.last_purchase_date)}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col sm:flex-row gap-2">
                          {product.validation_status === 'pending_analysis' && (
                            <>
                              <button
                                onClick={() => setModal({ type: 'approve', productId: product.id })}
                                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-green-700 transition"
                              >
                                Voltar Para Venda
                              </button>
                              <button
                                onClick={() => setModal({ type: 'reject', productId: product.id })}
                                className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-700 transition"
                              >
                                Rejeitar
                              </button>
                            </>
                          )}
                          {product.validation_status === 'approved' && product.stock_status === 'out_of_stock' && (
                            <button
                              onClick={() => setModal({ type: 'approve', productId: product.id })}
                              className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                            >
                              Reposição
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}