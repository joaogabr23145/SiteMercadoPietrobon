'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function CadastroPage() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    street: '', number: '', neighborhood: '',
    city: '', state: 'GO', zip_code: '', complement: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    if (!form.name || !form.email || !form.phone) {
      setError('Nome, e-mail e telefone são obrigatórios.');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await supabase.from('customers').insert([form]);
    if (err) {
      setError(err.message.includes('unique') ? 'Este e-mail já está cadastrado.' : 'Erro ao cadastrar. Tente novamente.');
    } else {
      setSuccess(true);
    }
    setLoading(false);
  }

  if (success) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f1117' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-10 text-center max-w-sm w-full mx-4">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Cadastro realizado!</h2>
        <p className="text-gray-500 mb-6">Bem-vindo ao Pietrobon, {form.name.split(' ')[0]}!</p>
        <button
          onClick={() => window.location.href = '/'}
          className="w-full py-3 rounded-xl text-white font-bold"
          style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
        >
          Ir para o site
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: '#0f1117' }}>
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-orange-500 mb-1">Pietrobon</h1>
          <p className="text-gray-400">Crie sua conta e aproveite nossas ofertas</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Faixa topo */}
          <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-4">
            <h2 className="text-white font-bold text-lg">Dados Pessoais</h2>
          </div>

          <div className="px-6 py-6 space-y-4">
            {/* Nome */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome completo *</label>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="Seu nome completo"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="seu@email.com"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>

            {/* Telefone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone *</label>
              <input name="phone" value={form.phone} onChange={handleChange}
                placeholder="(62) 99999-9999"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
          </div>

          {/* Endereço */}
          <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-4">
            <h2 className="text-white font-bold text-lg">Endereço de Entrega</h2>
          </div>

          <div className="px-6 py-6 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Rua / Avenida</label>
                <input name="street" value={form.street} onChange={handleChange}
                  placeholder="Nome da rua"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                <input name="number" value={form.number} onChange={handleChange}
                  placeholder="Nº"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
              <input name="neighborhood" value={form.neighborhood} onChange={handleChange}
                placeholder="Seu bairro"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                <input name="zip_code" value={form.zip_code} onChange={handleChange}
                  placeholder="00000-000"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                <input name="city" value={form.city} onChange={handleChange}
                  placeholder="Aparecida de Goiânia"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Complemento</label>
              <input name="complement" value={form.complement} onChange={handleChange}
                placeholder="Apto, bloco, referência..."
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3 rounded-xl text-white font-bold text-base transition disabled:opacity-50 mt-2"
              style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
            >
              {loading ? 'Cadastrando...' : 'Criar minha conta'}
            </button>

            <p className="text-center text-sm text-gray-500">
              Já tem conta?{' '}
              <span onClick={() => window.location.href = '/'} className="text-orange-600 font-medium cursor-pointer hover:underline">
                Voltar ao início
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}