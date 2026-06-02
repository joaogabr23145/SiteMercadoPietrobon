'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, Category } from '@/lib/supabase';
import { importProducts, RawProductData } from '@/lib/productImporter';

type UserRole = 'adm' | 'staff' | 'client' | 'delivery';

interface ParsedProduct extends RawProductData {
  _rowIndex: number;
}

type Step = 'upload' | 'preview' | 'importing' | 'result';

const CATEGORY_ICONS: Record<string, string> = {
  'mercearia': '🌾 Mercearia',
  'bebidas': '🧃 Bebidas',
  'acougue': '🥩 Açougue',
  'frios-laticinios': '🧀 Frios e Laticinios',
  'perfumaria': '🧼 Perfumaria',
  'hortifruti': '🥗 Hotifruit',
  'padaria-confeitaria': '🥐 Padaria e Confeitaria',
  'bazar': '🔪 Bazar'
};

function parseTableText(raw: string): ParsedProduct[] {
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
  const products: ParsedProduct[] = [];

  let dataStart = 0;
  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const l = lines[i].toLowerCase();
    if (l.includes('descri') || l.includes('codigo') || l.includes('produto')) {
      dataStart = i + 1;
      break;
    }
  }

  for (let i = dataStart; i < lines.length; i++) {
    const line = lines[i];
    const cols = line.split(/\t|;|\|/).map(c => c.trim()).filter(Boolean);
    if (cols.length < 3) continue;

    let descCol = -1, vendaCol = -1, ofertaCol = -1, estCol = -1;
    let dtaVendaCol = -1, dtaCompraCol = -1;

    let maxTextLen = 0;
    for (let c = 0; c < cols.length; c++) {
      const isNum  = /^[\d.,\-]+$/.test(cols[c]);
      const isDate = /^\d{2}\/\d{2}\/\d{4}$/.test(cols[c]);
      if (!isNum && !isDate && cols[c].length > maxTextLen) {
        maxTextLen = cols[c].length;
        descCol = c;
      }
    }
    if (descCol === -1) descCol = 0;

    const numericCols: number[] = [];
    const dateCols: number[] = [];

    for (let c = 0; c < cols.length; c++) {
      if (c === descCol) continue;
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(cols[c])) dateCols.push(c);
      else if (/^[\d.,\-]+$/.test(cols[c])) numericCols.push(c);
    }

    if (numericCols.length >= 3) {
      vendaCol   = numericCols[0];
      ofertaCol  = numericCols[1];
      estCol     = numericCols[2];
    } else if (numericCols.length === 2) {
      vendaCol = numericCols[0];
      estCol   = numericCols[1];
    } else if (numericCols.length === 1) {
      vendaCol = numericCols[0];
    }
    if (dateCols.length >= 2) {
      dtaVendaCol  = dateCols[0];
      dtaCompraCol = dateCols[1];
    } else if (dateCols.length === 1) {
      dtaVendaCol = dateCols[0];
    }

    const descricao = cols[descCol];
    if (!descricao || descricao.length < 3) continue;
    if (/total|subtotal|pagina|página|emissao|emissão|data:|hora:/i.test(descricao)) continue;

    products.push({
      _rowIndex:  i,
      descricao,
      oferta:    ofertaCol    !== -1 ? cols[ofertaCol]    : null,
      venda:     vendaCol     !== -1 ? cols[vendaCol]     : '0',
      estAtual:  estCol       !== -1 ? cols[estCol]       : '0',
      dtaVenda:  dtaVendaCol  !== -1 ? cols[dtaVendaCol]  : null,
      dtaCompra: dtaCompraCol !== -1 ? cols[dtaCompraCol] : null,
    });
  }

  return products;
}

export default function ImportarPDFPage() {
  const [user] = useState<{ name: string; role: UserRole } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const u = JSON.parse(localStorage.getItem('@pietrobon:user') || 'null');
      if (u?.role === 'adm' || u?.role === 'staff') return u;
    } catch { /* noop */ }
    return null;
  });

  const [step, setStep]                   = useState<Step>('upload');
  const [category, setCategory]           = useState<string>('');
  const [dragging, setDragging]           = useState(false);
  const [fileName, setFileName]           = useState('');
  const [products, setProducts]           = useState<ParsedProduct[]>([]);
  const [editMap, setEditMap]             = useState<Record<number, Partial<ParsedProduct>>>({});
  const [importResult, setImportResult]   = useState<any>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [errorMsg, setErrorMsg]           = useState('');
  const MAIN_CATEGORIES = [
    { slug: 'acougue',             label: 'Açougue',              icon: '🥩' },
    { slug: 'mercearia',           label: 'Mercearia',            icon: '🌾' },
    { slug: 'bebidas',             label: 'Bebidas',              icon: '🧃' },
    { slug: 'frios-laticinios',    label: 'Frios e Laticínios',   icon: '🧀' },
    { slug: 'perfumaria',          label: 'Perfumaria / Limpeza', icon: '🧼' },
    { slug: 'hortifruti',          label: 'Hortifruti',           icon: '🥦' },
    { slug: 'bazar',               label: 'Bazar',                icon: '🏪' },
    { slug: 'padaria-confeitaria', label: 'Padaria e Confeitaria',icon: '🍞' },
  ];
  const fileInputRef: any = useRef(null);

  useEffect(() => {
    if (!user) {
      if (typeof window !== 'undefined') window.location.href = '/';
      return;
    }

    async function loadCategories() {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('parent_id', null)
          .eq('is_active', true)
          .order('sort_order');

        if (!error && data) {
          setMainCategories(data);
        }
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
      }
    }

    loadCategories();
  }, [user]);

  if (!user) {
    if (typeof window !== 'undefined') window.location.href = '/';
    return null;
  }

  async function processFile(file: File) {
    setErrorMsg('');
    setFileName(file.name);
    try {
      let text = '';
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const arrayBuffer = await file.arrayBuffer();
        try {
          await new Promise<void>((resolve, reject) => {
            if ((window as any).pdfjsLib) { resolve(); return; }
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = () => resolve();
            script.onerror = reject;
            document.head.appendChild(script);
          });
          const pdfjsLib = (window as any).pdfjsLib;
          pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pages: string[] = [];
          for (let p = 1; p <= pdf.numPages; p++) {
            const page    = await pdf.getPage(p);
            const content = await page.getTextContent();
            const byY = new Map<number, Array<{x: number, str: string}>>();
            for (const item of content.items as any[]) {
              const y = Math.round(item.transform[5]);
              const x = item.transform[4];
              if (!byY.has(y)) byY.set(y, []);
              byY.get(y)!.push({ x, str: item.str });
            }
            const sorted = [...byY.entries()].sort((a, b) => b[0] - a[0]);
            pages.push(sorted.map(function(entry) {
              return entry[1].sort(function(a, b) { return a.x - b.x; }).map(function(c) { return c.str; }).join('\t');
            }).join('\n'));
          }
          text = pages.join('\n');
        } catch (err) {
          setErrorMsg('Erro ao ler PDF: ' + (err instanceof Error ? err.message : String(err)));
          return;
        }
      } else {
        text = await file.text();
      }

      const parsed = parseTableText(text);
      if (parsed.length === 0) {
        setErrorMsg('Nenhum produto encontrado. Verifique se o arquivo contém tabela com as colunas esperadas.');
        return;
      }
      setProducts(parsed);
      setEditMap({});
      setStep('preview');
    } catch (err) {
      setErrorMsg('Erro ao processar arquivo: ' + (err instanceof Error ? err.message : String(err)));
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  function editCell(rowIdx: number, field: keyof ParsedProduct, value: string) {
    setEditMap(prev => ({ ...prev, [rowIdx]: { ...prev[rowIdx], [field]: value } }));
  }

  function getVal(p: ParsedProduct, field: keyof ParsedProduct) {
    const override = editMap[p._rowIndex];
    if (override && field in override) return (override as any)[field] ?? '';
    return (p as any)[field] ?? '';
  }

  function mergedProduct(p: ParsedProduct): ParsedProduct {
    return { ...p, ...(editMap[p._rowIndex] || {}) };
  }

  async function handleImport() {
    if (!category) { setErrorMsg('Selecione a categoria principal antes de importar.'); return; }
    setStep('importing');
    setImportProgress(0);
    const finalProducts = products.map(mergedProduct);
    const progressInterval = setInterval(() => {
      setImportProgress(p => Math.min(p + Math.random() * 8, 90));
    }, 200);
    try {
      const result = await importProducts(finalProducts, category);
      clearInterval(progressInterval);
      setImportProgress(100);
      setImportResult(result);
      setTimeout(() => setStep('result'), 500);
    } catch (err) {
      clearInterval(progressInterval);
      setErrorMsg('Erro na importação: ' + (err instanceof Error ? err.message : String(err)));
      setStep('preview');
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f1117', fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>

      {/* Navbar */}
      <nav style={{ background: '#1a1d27', borderBottom: '1px solid #2a2d3a' }} className="sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">
          <button onClick={() => window.location.href = '/'}
            className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition text-sm font-semibold">
            ← Voltar
          </button>
          <div className="w-px h-5" style={{ background: '#2a2d3a' }} />
          <span className="text-white font-bold text-sm">Importar Produtos via PDF</span>
          <div className="ml-auto flex items-center gap-2">
            <span style={{
              background: user.role === 'adm' ? '#7c3aed22' : '#0d737722',
              border: `1px solid ${user.role === 'adm' ? '#7c3aed' : '#0d9488'}`,
              color: user.role === 'adm' ? '#a78bfa' : '#2dd4bf'
            }} className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
              {user.role}
            </span>
            <span className="text-gray-400 text-xs">{user.name}</span>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">

        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          {(['upload', 'preview', 'importing', 'result'] as Step[]).map((s, idx) => {
            const labels = ['Upload', 'Revisão', 'Importando', 'Resultado'];
            const active = step === s;
            const done   = ['upload','preview','importing','result'].indexOf(step) > idx;
            return (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  active ? 'text-white' : done ? 'text-green-400' : 'text-gray-600'
                }`} style={{
                  background: active ? '#ea580c' : done ? '#052e16' : '#1a1d27',
                  border: `1px solid ${active ? '#ea580c' : done ? '#166534' : '#2a2d3a'}`
                }}>
                  {done ? '✓' : idx + 1} {labels[idx]}
                </div>
                {idx < 3 && <div style={{ background: done ? '#166534' : '#2a2d3a', width: 24, height: 1 }} />}
              </div>
            );
          })}
        </div>

        {/* ── UPLOAD ── */}
        {step === 'upload' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }} className="rounded-2xl p-6">
              <h2 className="text-white font-black text-lg mb-1">1. Selecione a Categoria Principal</h2>
              <p className="text-gray-500 text-xs mb-4">O sistema classificará automaticamente nas subcategorias.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {MAIN_CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => setCategory(cat.slug)}
                    className="flex items-center gap-2 p-3 rounded-xl font-bold text-sm transition-all"
                    style={{
                      background: category === cat.slug ? '#ea580c' : '#0f1117',
                      border: `1px solid ${category === cat.slug ? '#ea580c' : '#2a2d3a'}`,
                      color: category === cat.slug ? '#fff' : '#9ca3af',
                    }}>
                    <span className="text-xl">{CATEGORY_ICONS[cat.slug] || '📦'}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                background: dragging ? '#1e2d1a' : '#1a1d27',
                border: `2px dashed ${dragging ? '#4ade80' : category ? '#ea580c' : '#2a2d3a'}`,
              }}
              className="rounded-2xl p-10 text-center cursor-pointer transition-all"
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input ref={fileInputRef} type="file" accept=".pdf,.csv,.txt" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
              <div className="text-5xl mb-4">{dragging ? '📂' : '📄'}</div>
              <p className="text-white font-bold text-base mb-1">
                {dragging ? 'Solte o arquivo aqui' : 'Arraste o PDF ou clique para selecionar'}
              </p>
              <p className="text-gray-500 text-xs">Suporta PDF, CSV e TXT</p>
              {fileName && <p className="text-orange-400 text-sm mt-3 font-mono">📎 {fileName}</p>}
            </div>

            <div style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }} className="rounded-xl p-4">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-wide mb-2">Colunas esperadas</p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {['Descrição','Oferta','Venda','Est.Atual','Dta.Venda','Dta.Compra'].map(col => (
                  <span key={col} style={{ background: '#0f1117', border: '1px solid #2a2d3a' }}
                    className="px-2 py-1 rounded text-xs text-gray-300 font-mono text-center">{col}</span>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div style={{ background: '#2d1111', border: '1px solid #ef4444' }} className="rounded-xl p-4">
                <p className="text-red-400 text-sm">⚠️ {errorMsg}</p>
              </div>
            )}
          </div>
        )}

        {/* ── PREVIEW ── */}
        {step === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-white font-black text-lg">{products.length} produtos encontrados</h2>
                <p className="text-gray-500 text-xs mt-0.5">
                  Categoria: <span className="text-orange-400 font-bold">{MAIN_CATEGORIES.find(c => c.slug === category)?.label}</span> — Edite qualquer campo antes de importar.
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => { setStep('upload'); setProducts([]); setFileName(''); }}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-gray-400 hover:text-white transition"
                  style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }}>
                  ← Voltar
                </button>
                <button onClick={handleImport}
                  className="px-6 py-2 rounded-xl text-sm font-black text-white transition hover:opacity-90"
                  style={{ background: '#ea580c' }}>
                  🚀 Importar {products.length} Produtos
                </button>
              </div>
            </div>

            {errorMsg && (
              <div style={{ background: '#2d1111', border: '1px solid #ef4444' }} className="rounded-xl p-3">
                <p className="text-red-400 text-xs">⚠️ {errorMsg}</p>
              </div>
            )}

            <div style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }} className="rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ background: '#0f1117', borderBottom: '1px solid #2a2d3a' }}>
                      {['#','Descrição','Oferta (R$)','Venda (R$)','Estoque','Ult. Venda','Ult. Compra','Status'].map(h => (
                        <th key={h} className="px-3 py-2.5 text-left text-gray-500 font-bold uppercase tracking-wide text-[10px]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => {
                      const m       = mergedProduct(p);
                      const venda   = parseFloat(String(m.venda).replace(',', '.'));
                      const estoque = parseFloat(String(m.estAtual).replace(',', '.'));
                      const noPrice = !venda || venda <= 0;
                      const noAct   = !m.dtaVenda && !m.dtaCompra;
                      let status = '✅ Aprovado', statusColor = '#4ade80';
                      if (noPrice)                      { status = '❌ Rejeitado (sem preço)';  statusColor = '#f87171'; }
                      else if (noAct && estoque <= 0)   { status = '❌ Rejeitado (inativo)';    statusColor = '#f87171'; }
                      else if (estoque <= 0 && !noAct)  { status = '⏳ Em Análise';             statusColor = '#fbbf24'; }
                      return (
                        <tr key={p._rowIndex} style={{ borderBottom: '1px solid #1e2130' }} className="hover:bg-white/5 transition-colors">
                          <td className="px-3 py-2 text-gray-600 font-mono">{i + 1}</td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'descricao')} onChange={e => editCell(p._rowIndex,'descricao',e.target.value)}
                              className="bg-transparent text-white font-medium w-full min-w-[180px] outline-none border-b border-transparent hover:border-orange-500 focus:border-orange-500 transition" />
                          </td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'oferta') ?? ''} onChange={e => editCell(p._rowIndex,'oferta',e.target.value)} placeholder="—"
                              className="bg-transparent text-green-400 w-20 font-mono outline-none border-b border-transparent hover:border-green-500 focus:border-green-500 transition" />
                          </td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'venda')} onChange={e => editCell(p._rowIndex,'venda',e.target.value)}
                              className="bg-transparent text-orange-400 w-20 font-mono outline-none border-b border-transparent hover:border-orange-500 focus:border-orange-500 transition" />
                          </td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'estAtual')} onChange={e => editCell(p._rowIndex,'estAtual',e.target.value)}
                              className={`bg-transparent w-16 font-mono outline-none border-b border-transparent hover:border-blue-500 focus:border-blue-500 transition ${estoque > 0 ? 'text-blue-400' : 'text-red-400'}`} />
                          </td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'dtaVenda') ?? ''} onChange={e => editCell(p._rowIndex,'dtaVenda',e.target.value)} placeholder="dd/mm/aaaa"
                              className="bg-transparent text-gray-400 w-24 font-mono outline-none border-b border-transparent hover:border-gray-500 focus:border-gray-500 transition text-[10px]" />
                          </td>
                          <td className="px-3 py-2">
                            <input value={getVal(p,'dtaCompra') ?? ''} onChange={e => editCell(p._rowIndex,'dtaCompra',e.target.value)} placeholder="dd/mm/aaaa"
                              className="bg-transparent text-gray-400 w-24 font-mono outline-none border-b border-transparent hover:border-gray-500 focus:border-gray-500 transition text-[10px]" />
                          </td>
                          <td className="px-3 py-2">
                            <span className="text-[10px] font-bold" style={{ color: statusColor }}>{status}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── IMPORTING ── */}
        {step === 'importing' && (
          <div className="max-w-md mx-auto text-center py-24 space-y-6">
            <div className="text-6xl animate-bounce">⚙️</div>
            <h2 className="text-white font-black text-xl">Importando produtos...</h2>
            <p className="text-gray-500 text-sm">Validando, classificando e salvando no banco de dados.</p>
            <div style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }} className="rounded-full h-3 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300"
                style={{ width: `${importProgress}%`, background: 'linear-gradient(90deg, #ea580c, #f97316)' }} />
            </div>
            <p className="text-orange-400 font-mono text-sm">{Math.round(importProgress)}%</p>
          </div>
        )}

        {/* ── RESULT ── */}
        {step === 'result' && importResult && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
              <div className="text-5xl mb-3">🎉</div>
              <h2 className="text-white font-black text-2xl">Importação Concluída!</h2>
              <p className="text-gray-500 text-sm mt-1">Produtos processados e salvos no banco de dados.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total',       value: importResult.total,           color: '#60a5fa', bg: '#1e3a5f' },
                { label: 'Aprovados',   value: importResult.approved,        color: '#4ade80', bg: '#14532d' },
                { label: 'Em Análise',  value: importResult.pendingAnalysis, color: '#fbbf24', bg: '#422006' },
                { label: 'Rejeitados',  value: importResult.rejected,        color: '#f87171', bg: '#450a0a' },
              ].map(card => (
                <div key={card.label} className="rounded-xl p-4 text-center"
                  style={{ background: card.bg + '88', border: `1px solid ${card.color}33` }}>
                  <p className="text-4xl font-black" style={{ color: card.color }}>{card.value}</p>
                  <p className="text-gray-400 text-xs font-bold mt-1">{card.label}</p>
                </div>
              ))}
            </div>

            {importResult.errors.length > 0 && (
              <div style={{ background: '#2d1111', border: '1px solid #ef4444' }} className="rounded-xl p-4">
                <p className="text-red-400 text-xs font-bold uppercase mb-2">Erros ({importResult.errors.length})</p>
                <ul className="space-y-1">
                  {importResult.errors.map((e, i) => (
                    <li key={i} className="text-red-300 text-xs font-mono">• {e.productName}: {e.error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ background: '#1a1d27', border: '1px solid #2a2d3a' }} className="rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b" style={{ borderColor: '#2a2d3a' }}>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wide">Detalhes por produto</p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {importResult.details.map((d, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5 border-b" style={{ borderColor: '#1e2130' }}>
                    <span className="text-base">
                      {d.status === 'approved' ? '✅' : d.status === 'pending_analysis' ? '⏳' : '❌'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-medium truncate">{d.name}</p>
                      <p className="text-gray-500 text-[10px] truncate">{d.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setStep('upload'); setProducts([]); setFileName(''); setImportResult(null); setCategory(''); }}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition hover:opacity-80"
                style={{ background: '#1a1d27', border: '1px solid #2a2d3a', color: '#9ca3af' }}>
                Importar Outro PDF
              </button>
              {importResult.pendingAnalysis > 0 && (
                <button onClick={() => window.location.href = '/analise'}
                  className="flex-1 py-3 rounded-xl font-black text-sm text-white transition hover:opacity-90"
                  style={{ background: '#d97706' }}>
                  Ver Em Análise ({importResult.pendingAnalysis})
                </button>
              )}
              <button onClick={() => window.location.href = '/'}
                className="flex-1 py-3 rounded-xl font-black text-sm text-white transition hover:opacity-90"
                style={{ background: '#ea580c' }}>
                Ir Para a Loja
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}