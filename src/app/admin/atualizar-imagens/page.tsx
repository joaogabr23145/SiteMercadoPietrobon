'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function AtualizarImagensPage() {
  const [log, setLog] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  async function fetchImage(productName: string): Promise<string> {
    try {
      const res = await fetch(`/api/buscar-imagem?q=${encodeURIComponent(productName)}`);
      const data = await res.json();
      return data.image || '';
    } catch {}
    return '';
  }
  function addLog(msg: string) {
    setLog(prev => [...prev, msg]);
  }

  async function handleRun() {
    setRunning(true);
    setDone(false);
    setLog([]);

    // Busca todos os produtos sem imagem ou com imagem local
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name')
      .or('image_url.is.null,image_url.like./%');

    if (error || !products) {
      addLog('❌ Erro ao buscar produtos: ' + error?.message);
      setRunning(false);
      return;
    }

    addLog(`🔍 ${products.length} produtos sem imagem encontrados. Iniciando busca...`);

    let ok = 0;
    let fail = 0;

    for (const product of products) {
      // Pausa de 200ms entre buscas para não exceder a cota
      await new Promise(r => setTimeout(r, 200));

      const imageUrl = await fetchImage(product.name);

      if (imageUrl) {
        await supabase
          .from('products')
          .update({ image_url: imageUrl })
          .eq('id', product.id);
        addLog(`✅ ${product.name}`);
        ok++;
      } else {
        addLog(`⚠️ Sem imagem: ${product.name}`);
        fail++;
      }
    }

    addLog(`\n🎉 Concluído! ${ok} atualizados, ${fail} sem imagem.`);
    setDone(true);
    setRunning(false);
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f1117' }}>
      <nav style={{ background: '#1a1d27', borderBottom: '1px solid #2a2d3a' }} className="sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-4">
          <span className="text-xl font-bold text-orange-500">Pietrobon</span>
          <button
            onClick={() => window.location.href = '/'}
            className="ml-auto text-sm text-gray-400 hover:text-white transition"
          >
            ← Voltar
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-white mb-2">Atualizar Imagens dos Produtos</h1>
        <p className="text-gray-400 mb-8">
          Busca automaticamente imagens no Google para todos os produtos que ainda não têm foto.
          O plano gratuito permite <span className="text-orange-400 font-semibold">100 buscas por dia</span>.
        </p>

        <button
          onClick={handleRun}
          disabled={running}
          className="px-6 py-3 rounded-xl text-white font-bold text-base transition disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
        >
          {running ? '⏳ Buscando imagens...' : '🚀 Iniciar Busca de Imagens'}
        </button>

        {log.length > 0 && (
          <div className="mt-8 bg-gray-900 rounded-xl p-5 border border-gray-700 max-h-96 overflow-y-auto">
            {log.map((line, i) => (
              <p key={i} className={`text-sm font-mono mb-1 ${
                line.startsWith('✅') ? 'text-green-400' :
                line.startsWith('⚠️') ? 'text-yellow-400' :
                line.startsWith('❌') ? 'text-red-400' :
                line.startsWith('🎉') ? 'text-orange-400 font-bold' :
                'text-gray-300'
              }`}>
                {line}
              </p>
            ))}
          </div>
        )}

        {done && (
          <div className="mt-6 p-4 rounded-xl border border-orange-500 text-orange-300 text-sm">
            ✅ Processo finalizado! Acesse a página inicial para ver os produtos com as novas imagens.
          </div>
        )}
      </main>
    </div>
  );
}