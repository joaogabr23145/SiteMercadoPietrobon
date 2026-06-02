/**
 * EXEMPLO DE IMPORTAÇÃO DE PRODUTOS
 *
 * Este arquivo demonstra como usar o sistema de importação de produtos
 * quando os dados dos PDFs estiverem disponíveis.
 *
 * Formato esperado dos dados brutos:
 * - descricao: Nome do produto
 * - oferta: Preço de oferta (opcional)
 * - venda: Preço de venda (obrigatório)
 * - estAtual: Estoque atual
 * - dtaVenda: Data da última venda (opcional, formato DD/MM/YYYY)
 * - dtaCompra: Data da última compra (opcional, formato DD/MM/YYYY)
 */

import { importProducts, RawProductData } from './productImporter';

// ============================================================================
// EXEMPLO: Dados fictícios de produtos do Açougue
// ============================================================================
const exemploProdutosAco: RawProductData[] = [
  {
    descricao: 'Patinho Bovino kg',
    oferta: '39.90',
    venda: '44.90',
    estAtual: '15',
    dtaVenda: '28/05/2026',
    dtaCompra: '25/05/2026'
  },
  {
    descricao: 'Maminha Bovina kg',
    oferta: null,
    venda: '49.90',
    estAtual: '0', // Sem estoque
    dtaVenda: '20/05/2026', // Venda recente
    dtaCompra: '18/05/2026'
  },
  {
    descricao: 'Produto Sem Movimentação',
    oferta: null,
    venda: '29.90',
    estAtual: '0', // Sem estoque
    dtaVenda: '15/01/2025', // Venda antiga (mais de 90 dias)
    dtaCompra: '10/01/2025' // Compra antiga
  },
  {
    descricao: 'Produto Sem Preço',
    oferta: null,
    venda: '0', // Sem preço de venda
    estAtual: '10',
    dtaVenda: '25/05/2026',
    dtaCompra: '20/05/2026'
  }
];

// ============================================================================
// COMO USAR O SISTEMA DE IMPORTAÇÃO
// ============================================================================

async function executarImportacao() {
  try {
    console.log('🔍 Iniciando importação de produtos do Açougue...\n');

    const resultado = await importProducts(exemploProdutosAco, 'acougue');

    console.log('\n========================================');
    console.log('📊 RESULTADO DA IMPORTAÇÃO');
    console.log('========================================');
    console.log(`Total processado: ${resultado.total}`);
    console.log(`✅ Aprovados: ${resultado.approved}`);
    console.log(`⏳ Em Análise: ${resultado.pendingAnalysis}`);
    console.log(`❌ Rejeitados: ${resultado.rejected}`);
    console.log(`⚠️  Erros: ${resultado.errors.length}`);

    if (resultado.errors.length > 0) {
      console.log('\n❌ ERROS:');
      resultado.errors.forEach(erro => {
        console.log(`  - ${erro.productName}: ${erro.error}`);
      });
    }

    console.log('\n📝 DETALHES:');
    resultado.details.forEach((detalhe, index) => {
      console.log(`\n${index + 1}. ${detalhe.name}`);
      console.log(`   Status: ${detalhe.status.toUpperCase()}`);
      console.log(`   Notas: ${detalhe.notes}`);
      console.log(`   Categoria: ${detalhe.category}`);
    });

    console.log('\n✅ Importação concluída!');
  } catch (error) {
    console.error('❌ Erro durante importação:', error);
  }
}

// ============================================================================
// EXPLICAÇÃO DOS 4 REQUISITOS OBRIGATÓRIOS
// ============================================================================
console.log(`
============================================================
📋 SISTEMA DE VALIDAÇÃO DE PRODUTOS - 4 REQUISITOS OBRIGATÓRIOS
============================================================

1️⃣  REQUISITO: Produto deve ter PREÇO DE VENDA
   - Se NÃO tem preço de venda → REJEITADO (não entra no sistema)

2️⃣  REQUISITO: Produto deve ter VENDA recente OU COMPRA recente
   - Venda/Compra dentro dos últimos 90 dias = RECENTE
   - Se tem venda recente → APROVADO (entra visível)
   - Se tem compra recente → APROVADO (entra visível)
   - Se NÃO tem venda/compra recente → verificar próximo requisito

3️⃣  REQUISITO: Estoque zero com atividade recente
   - Se estoque = 0 E tem venda/compra recente → EM ANÁLISE
   - Vai para seção "Produtos Em Análise" (staff only)
   - Botão "Voltar Para Venda" disponível

4️⃣  REQUISITO: Estoque zero sem atividade recente
   - Se estoque = 0 E NÃO tem atividade recente → REJEITADO
   - Produto NÃO entra no sistema

============================================================
📊 FLUXO DE DECISÃO
============================================================

PRODUTO
  │
  ├─ Tem preço de venda?
  │   └─ NÃO → REJEITADO ❌
  │   └─ SIM → Continuar...
  │
  ├─ Tem venda/compra recente (90 dias)?
  │   └─ SIM → APROVADO ✅ (visível para clientes)
  │   └─ NÃO → Continuar...
  │
  ├─ Estoque atual > 0?
  │   └─ SIM → APROVADO ✅ (visível)
  │   └─ NÃO → REJEITADO ❌ (sem estoque E sem atividade)

============================================================
`);

// Executar exemplo (descomente a linha abaixo para testar)

export { executarImportacao };
