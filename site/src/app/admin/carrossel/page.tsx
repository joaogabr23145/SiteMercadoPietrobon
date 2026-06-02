'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Slide {
  id: string;
  image_url: string;
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  bg: string;
  expires_at: string | null;
  is_active: boolean;
  sort_order: number;
}

const EMPTY_FORM = {
  image_url: '', image_url_2: '', image_url_3: '',image_url_4: '',
  tag: '', title: '', subtitle: '',
  cta: 'Ver Ofertas', bg: 'linear-gradient(135deg, #ea580c, #f97316)',
  fit_mode: 'contain' as 'contain' | 'cover',   // ← linha nova
  days: '', hours: '', minutes: '',
};

const BG_OPTIONS = [
  { label: 'Laranja', value: 'linear-gradient(135deg, #ea580c, #f97316)' },
  { label: 'Verde', value: 'linear-gradient(135deg, #1a6b2e, #3db85a)' },
  { label: 'Vermelho', value: 'linear-gradient(135deg, #7a1a0e, #e04a28)' },
  { label: 'Azul', value: 'linear-gradient(135deg, #0a3d6b, #1a72cc)' },
  { label: 'Dourado', value: 'linear-gradient(135deg, #7a4800, #e08a1a)' },
  { label: 'Roxo', value: 'linear-gradient(135deg, #4c1d95, #7c3aed)' },
];

export default function CarrosselPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Slide | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchSlides(); }, []);

  async function fetchSlides() {
    setLoading(true);
    const { data } = await supabase.from('carousel_slides').select('*').order('sort_order');
    setSlides(data || []);
    setLoading(false);
  }

  function calcExpiresAt() {
    const d = parseInt(form.days || '0');
    const h = parseInt(form.hours || '0');
    const m = parseInt(form.minutes || '0');
    if (d === 0 && h === 0 && m === 0) return null;
    const ms = ((d * 24 * 60) + (h * 60) + m) * 60 * 1000;
    return new Date(Date.now() + ms).toISOString();
  }

  function timeLeft(expiresAt: string | null) {
    if (!expiresAt) return 'Sem prazo';
    const diff = new Date(expiresAt).getTime() - Date.now();
    if (diff <= 0) return '⚠️ Expirado';
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${d > 0 ? d + 'd ' : ''}${h > 0 ? h + 'h ' : ''}${m}m restantes`;
  }

  async function handleSave() {
    if (!form.image_url || !form.title) return;
    setSaving(true);
    await supabase.from('carousel_slides').insert([{
      image_url: form.image_url,
      image_url_2: form.image_url_2 || null,
      image_url_3: form.image_url_3 || null,
      tag: form.tag,
      title: form.title,
      subtitle: form.subtitle,
      cta: form.cta,
      bg: form.bg,
      fit_mode: form.fit_mode,   // ← linha nova
      expires_at: calcExpiresAt(),
      is_active: true,
      sort_order: slides.length,
    }]);
    setSaving(false);
    setModal(null);
    setForm({ ...EMPTY_FORM });
    fetchSlides();
  }


  async function handleDelete() {
    if (!selected) return;
    setSaving(true);
    await supabase.from('carousel_slides').delete().eq('id', selected.id);
    setSaving(false);
    setModal(null);
    fetchSlides();
  }

  async function toggleActive(slide: Slide) {
    await supabase.from('carousel_slides').update({ is_active: !slide.is_active }).eq('id', slide.id);
    fetchSlides();
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>

          {modal === 'create' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-4 sticky top-0 z-10">
                <h2 className="text-white font-bold text-lg">🖼️ Novo Slide</h2>
              </div>
              <div className="px-6 py-6 space-y-4">
{/* Imagem 2 */}
<div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Imagem 2 <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <div
                    className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                    onClick={() => document.getElementById('carousel-upload-2')?.click()}
                  >
                    <input id="carousel-upload-2" type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await fetch('/api/upload-imagem', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (data.url) setForm(p => ({ ...p, image_url_2: data.url }));
                        setUploading(false);
                      }}
                    />
                    {form.image_url_2 ? (
                      <div>
                        <img src={form.image_url_2} alt="preview" className="w-full h-20 object-cover rounded-xl" />
                        <p className="text-xs text-orange-600 mt-1">Clique para trocar</p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 py-2">📸 Clique para adicionar a 2ª imagem</p>
                    )}
                  </div>
                </div>

                {/* Imagem 3 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Imagem 3 <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <div
                    className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                    onClick={() => document.getElementById('carousel-upload-3')?.click()}
                  >
                    <input id="carousel-upload-3" type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await fetch('/api/upload-imagem', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (data.url) setForm(p => ({ ...p, image_url_3: data.url }));
                        setUploading(false);
                      }}
                    />
                    {form.image_url_3 ? (
                      <div>
                        <img src={form.image_url_3} alt="preview" className="w-full h-20 object-cover rounded-xl" />
                        <p className="text-xs text-orange-600 mt-1">Clique para trocar</p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 py-2">📸 Clique para adicionar a 3ª imagem</p>
                    )}
                   
                  </div>
                </div>
                 {/* Imagem 4 */}
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Imagem 4 <span className="text-gray-400 font-normal">(opcional)</span>
                  </label>
                  <div
                    className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition"
                    onClick={() => document.getElementById('carousel-upload-4')?.click()}
                  >
                    <input id="carousel-upload-4" type="file" accept="image/*" className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await fetch('/api/upload-imagem', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (data.url) setForm(p => ({ ...p, image_url_4: data.url }));
                        setUploading(false);
                      }}
                    />
                    {form.image_url_4 ? (
                      <div>
                        <img src={form.image_url_4} alt="preview" className="w-full h-20 object-cover rounded-xl" />
                        <p className="text-xs text-orange-600 mt-1">Clique para trocar</p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 py-2">📸 Clique para adicionar a 4ª imagem</p>
                    )}
                  </div>
                </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Imagem *</label>

                  {/* Upload de arquivo */}
                  <div
                    className="border-2 border-dashed border-orange-300 rounded-xl p-4 text-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition"
                    onClick={() => document.getElementById('carousel-upload')?.click()}
                  >
                    <input
                      id="carousel-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        try {
                          const fd = new FormData();
                          fd.append('file', file);
                          const res = await fetch('/api/upload-imagem', { method: 'POST', body: fd });
                          const data = await res.json();
                          if (data.url) {
                            setForm(p => ({ ...p, image_url: data.url }));
                          } else {
                            alert('Erro: ' + data.error);
                          }
                        } catch (err) {
                          alert('Erro ao enviar imagem');
                        }
                        setUploading(false);
                      }}
                    />
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2 text-orange-600">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
                        <span className="text-sm font-medium">Enviando imagem...</span>
                      </div>
                    ) : form.image_url ? (
                      <div className="relative">
                        <img src={form.image_url} alt="preview" className="w-full h-32 object-cover rounded-xl" />
                        <p className="text-xs text-orange-600 mt-2 font-medium">Clique para trocar a imagem</p>
                      </div>
                    ) : (
                      <div className="py-4">
                        <p className="text-3xl mb-2">📸</p>
                        <p className="text-sm font-medium text-gray-700">Clique para escolher uma imagem</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — máx. 5MB</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tag (etiqueta pequena)</label>
                  <input value={form.tag} onChange={e => setForm(p => ({ ...p, tag: e.target.value }))}
                    placeholder="Ex: Promoção da Semana"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                  <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="Ex: Ofertas imperdíveis!"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subtítulo</label>
                  <input value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))}
                    placeholder="Ex: Aproveite enquanto durar o estoque"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Texto do botão</label>
                  <input value={form.cta} onChange={e => setForm(p => ({ ...p, cta: e.target.value }))}
                    placeholder="Ver Ofertas"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>

                {/* Modo de exibição da imagem */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Modo de exibição da imagem
  </label>
  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={() => setForm(p => ({ ...p, fit_mode: 'contain' }))}
      className={`rounded-xl border-2 p-3 text-left transition ${
        form.fit_mode === 'contain'
          ? 'border-orange-500 bg-orange-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="text-xl mb-1">📋</div>
      <p className="text-sm font-bold text-gray-800">Encarte / Panfleto</p>
      <p className="text-xs text-gray-500 mt-0.5">
        Mostra a imagem inteira sem cortar. Ideal para encartes com preços e produtos.
      </p>
    </button>
    <button
      type="button"
      onClick={() => setForm(p => ({ ...p, fit_mode: 'cover' }))}
      className={`rounded-xl border-2 p-3 text-left transition ${
        form.fit_mode === 'cover'
          ? 'border-orange-500 bg-orange-50'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      <div className="text-xl mb-1">🖼️</div>
      <p className="text-sm font-bold text-gray-800">Foto / Banner</p>
      <p className="text-xs text-gray-500 mt-0.5">
        Preenche o espaço todo. Ideal para fotos bonitas ou banners horizontais.
      </p>
    </button>
  </div>
</div>

{/* Cor de fundo (só relevante para modo Foto/Banner) */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1">
    Cor de fundo{' '}
    <span className="text-gray-400 font-normal">
      {form.fit_mode === 'contain'
        ? '(detectada automaticamente no modo encarte)'
        : '(visível nas laterais no modo foto)'}
    </span>
  </label>
  <div className="grid grid-cols-3 gap-2">
    {BG_OPTIONS.map(opt => (
      <button
        key={opt.value}
        type="button"
        onClick={() => setForm(p => ({ ...p, bg: opt.value }))}
        className={`h-10 rounded-xl text-white text-xs font-bold border-2 transition ${
          form.bg === opt.value ? 'border-gray-900 scale-95' : 'border-transparent'
        }`}
        style={{ background: opt.value }}
      >
        {opt.label}
      </button>
    ))}
  </div>
</div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prazo de exibição <span className="text-gray-400 font-normal">(deixe em branco para sem prazo)</span></label>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Dias</p>
                      <input type="number" min="0" value={form.days} onChange={e => setForm(p => ({ ...p, days: e.target.value }))}
                        placeholder="0"
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Horas</p>
                      <input type="number" min="0" max="23" value={form.hours} onChange={e => setForm(p => ({ ...p, hours: e.target.value }))}
                        placeholder="0"
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Minutos</p>
                      <input type="number" min="0" max="59" value={form.minutes} onChange={e => setForm(p => ({ ...p, minutes: e.target.value }))}
                        placeholder="0"
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button onClick={handleSave} disabled={saving || !form.image_url || !form.title}
                    className="px-5 py-2.5 rounded-xl text-white font-bold disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
                    {saving ? 'Salvando...' : 'Adicionar Slide'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {modal === 'delete' && (
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
              <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }} className="px-6 py-4">
                <h2 className="text-white font-bold text-lg">🗑️ Remover Slide</h2>
              </div>
              <div className="px-6 py-6">
                <p className="text-gray-700 mb-2">Tem certeza que deseja remover o slide:</p>
                <p className="font-bold text-gray-900 mb-6">"{selected?.title}"</p>
                <div className="flex gap-3 justify-end">
                  <button onClick={() => setModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-medium hover:bg-gray-50">
                    Cancelar
                  </button>
                  <button onClick={handleDelete} disabled={saving}
                    className="px-5 py-2.5 rounded-xl text-white font-bold"
                    style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}>
                    {saving ? 'Removendo...' : 'Remover'}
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
          <span className="text-gray-400 text-sm hidden sm:block">/ Carrossel</span>
          <div className="ml-auto">
            <button onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition text-sm">
              ← Voltar
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Carrossel da Home</h1>
            <p className="text-gray-500 text-sm">Slides ativos substituem os padrões. Quando expiram ou são removidos, os padrões voltam automaticamente.</p>
          </div>
          <button onClick={() => setModal('create')}
            className="px-5 py-2.5 rounded-xl text-white font-bold text-sm"
            style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}>
            ➕ Novo Slide
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500 mx-auto mb-3"></div>
            <p className="text-gray-500">Carregando slides...</p>
          </div>
        ) : slides.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center">
            <p className="text-4xl mb-3">🖼️</p>
            <p className="text-gray-600 font-medium mb-1">Nenhum slide personalizado</p>
            <p className="text-gray-400 text-sm">O carrossel está usando os slides padrão do sistema.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {slides.map(slide => (
              <div key={slide.id} className={`bg-white rounded-xl shadow overflow-hidden flex ${!slide.is_active ? 'opacity-50' : ''}`}>
                {/* Preview da cor */}
                <div className="w-3 flex-shrink-0" style={{ background: slide.bg }} />
                {/* Imagem */}
                <img src={slide.image_url} alt="" className="w-24 h-24 object-cover flex-shrink-0" />
                {/* Info */}
                <div className="flex-1 px-4 py-3 min-w-0">
                  <p className="text-[10px] text-orange-600 font-bold uppercase tracking-wider">{slide.tag}</p>
                  <p className="font-bold text-gray-900 truncate">{slide.title}</p>
                  <p className="text-xs text-gray-500 truncate">{slide.subtitle}</p>
                  <p className={`text-xs mt-1 font-medium ${slide.expires_at && new Date(slide.expires_at) < new Date() ? 'text-red-500' : 'text-green-600'}`}>
                    🕐 {timeLeft(slide.expires_at)}
                  </p>
                </div>
                {/* Ações */}
                <div className="flex flex-col gap-2 justify-center px-4 flex-shrink-0">
                  <button onClick={() => toggleActive(slide)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${slide.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {slide.is_active ? 'Ativo' : 'Inativo'}
                  </button>
                  <button onClick={() => { setSelected(slide); setModal('delete'); }}
                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200 transition">
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}