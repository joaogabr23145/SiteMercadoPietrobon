'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zip_code: string;
  complement: string;
  created_at: string;
}

const EMPTY: Omit<Customer, 'id' | 'created_at'> = {
  name: '', email: '', phone: '', street: '',
  number: '', neighborhood: '', city: '',
  state: 'GO', zip_code: '', complement: ''
};

export default function ClientesPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    const u = localStorage.getItem('@pietrobon:user');
    if (u) setUserRole(JSON.parse(u).role);
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    setLoading(true);
    const { data } = await supabase.from('customers').select('*').order('name');
    setCustomers(data || []);
    setLoading(false);
  }

  const canEdit = userRole === 'adm' || userRole === 'staff';

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  function openCreate() {
    setForm({ ...EMPTY });
    setModal('create');
  }

  function openEdit(c: Customer) {
    setSelected(c);
    setForm({ name: c.name, email: c.email, phone: c.phone, street: c.street,
      number: c.number, neighborhood: c.neighborhood, city: c.city,
      state: c.state, zip_code: c.zip_code, complement: c.complement });
    setModal('edit');
  }

  function openDelete(c: Customer) {
    setSelected(c);
    setModal('delete');
  }

  async function handleSave() {
    if (!form.name || !form.email) return;
    setSaving(true);
    if (modal === 'create') {
      await supabase.from('customers').insert([form]);
    } else if (modal === 'edit' && selected) {
      await supabase.from('customers').update(form).eq('id', selected.id);
    }
    setSaving(false);
    setModal(null);
    fetchCustomers();
  }

  async function handleDelete() {
    if (!selected) return;
    setSaving(true);
    await supabase.from('customers').delete().eq('id', selected.id);
    setSaving(false);
    setModal(null);
    fetchCustomers();
  }

  function Field({ label, name, placeholder, type = 'text' }: { label: string, name: keyof typeof EMPTY, placeholder?: string, type?: string }) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input
          type={type}
          value={form[name]}
          onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))}
          placeholder={placeholder}
          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>

          {/* Criar / Editar */}
          {(modal === 'create' || modal === 'edit') && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-screen overflow-y-auto">
              <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-4 sticky top-0">
                <h2 className="text-white font-bold text-lg">
                  {modal === 'create' ? '➕ Novo Cliente' : '✏️ Editar Cliente'}
                </h2>
              </div>
              <div className="px-6 py-6 space-y-4">
                <Field label="Nome completo *" name="name" placeholder="Nome do cliente" />
                <Field label="E-mail *" name="email" type="email" placeholder="email@exemplo.com" />
                <Field label="Telefone" name="phone" placeholder="(62) 99999-9999" />
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold text-gray-500 uppercase mb-3">Endereço</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <Field label="Rua / Avenida" name="street" placeholder="Nome da rua" />
                    </div>
                    <Field label="Número" name="number" placeholder="Nº" />
                  </div>
                </div>
                <Field label="Bairro" name="neighborhood" placeholder="Bairro" />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="CEP" name="zip_code" placeholder="00000-000" />
                  <Field label="Cidade" name="city" placeholder="Cidade" />
                </div>
                <Field label="Complemento" name="complement" placeholder="Apto, bloco..." />
                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button onClick={handleSave} disabled={saving || !form.name || !form.email}
                    className="px-5 py-2.5 rounded-xl text-white font-bold disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
                    {saving ? 'Salvando...' : 'Salvar'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Deletar */}
          {modal === 'delete' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }} className="px-6 py-4">
                <h2 className="text-white font-bold text-lg">🗑️ Excluir Cliente</h2>
              </div>
              <div className="px-6 py-6">
                <p className="text-gray-700 mb-1">Tem certeza que deseja excluir:</p>
                <p className="font-bold text-gray-900 mb-6">{selected?.name}</p>
                <div className="flex gap-3 justify-end">
                  <button onClick={() => setModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button onClick={handleDelete} disabled={saving}
                    className="px-5 py-2.5 rounded-xl text-white font-bold"
                    style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}>
                    {saving ? 'Excluindo...' : 'Excluir'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navbar */}
      <nav className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <span className="text-2xl font-bold text-orange-600 cursor-pointer" onClick={() => window.location.href = '/'}>Pietrobon</span>
          <span className="text-gray-400 text-sm hidden sm:block">/ Clientes</span>
          <div className="ml-auto">
            <button onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition text-sm">
              ← Voltar
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Topo */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
            <p className="text-gray-500 text-sm">{customers.length} clientes cadastrados</p>
          </div>
          {canEdit && (
            <button onClick={openCreate}
              className="px-5 py-2.5 rounded-xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
              ➕ Novo Cliente
            </button>
          )}
        </div>

        {/* Busca */}
        <div className="mb-4">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Buscar por nome, e-mail ou telefone..."
            className="w-full sm:max-w-sm border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
          />
        </div>

        {/* Tabela */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500 mx-auto mb-3"></div>
            <p className="text-gray-500">Carregando clientes...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center text-gray-500">
            Nenhum cliente encontrado.
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['Nome', 'E-mail', 'Telefone', 'Endereço', 'Cadastro', ...(canEdit ? ['Ações'] : [])].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-orange-50 transition">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900 text-sm">{c.name}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{c.email}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{c.phone || '—'}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {c.street ? (
                          <span>{c.street}{c.number ? `, ${c.number}` : ''}{c.neighborhood ? ` — ${c.neighborhood}` : ''}{c.city ? `, ${c.city}` : ''}</span>
                        ) : <span className="text-gray-400">Não informado</span>}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {new Date(c.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      {canEdit && (
                        <td className="px-5 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(c)}
                              className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200 transition">
                              Editar
                            </button>
                            <button onClick={() => openDelete(c)}
                              className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200 transition">
                              Excluir
                            </button>
                          </div>
                        </td>
                      )}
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