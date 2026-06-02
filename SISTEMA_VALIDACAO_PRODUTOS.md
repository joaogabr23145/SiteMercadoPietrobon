# Sistema de Importação e Validação de Produtos - Pietrobon Supermercado

## 📋 Visão Geral

Este sistema foi desenvolvido para importar produtos de planilhas/PDFs, aplicar validação automática baseada em 4 requisitos obrigatórios, e gerenciar a visibilidade dos produtos no e-commerce.

---

## 🗄️ Estrutura do Banco de Dados

### Tabela: `categories`
- **Hierárquica**: Permite múltiplos níveis de subcategorias
- **Campos principais**:
  - `name`: Nome da categoria
  - `slug`: Identificador único para URL
  - `parent_id`: Referência para categoria pai (permite hierarquia)
  - `is_active`: Categoria ativa/inativa
  - `sort_order`: Ordem de exibição

### Tabela: `products`
- **Sistema de validação integrado**
- **Campos principais**:
  - `name`, `slug`, `description`: Identificação do produto
  - `category_id`: Categoria do produto
  - `image_url`: Imagem do produto
  - `offer_price`: Preço de oferta (opcional)
  - `sale_price`: Preço de venda (obrigatório)
  - `current_stock`: Estoque atual
  - `last_sale_date`: Data da última venda
  - `last_purchase_date`: Data da última compra
  - `validation_status`: Status da validação (approved, pending_analysis, rejected)
  - `validation_notes`: Notas sobre a validação
  - `is_visible`: Visível para clientes
  - `is_featured`: Produto em destaque
  - `stock_status`: Status do estoque (in_stock, out_of_stock, low_stock)

---

## ✅ 4 Requisitos Obrigatórios de Validação

### 1️⃣ Preço de Venda Válido
**REGRA**: Todo produto DEVE ter preço de venda válido e maior que zero.
- ❌ **SEM preço de venda** → REJEITADO (não entra no sistema)
- ✅ **COM preço de venda** → Continua validação...

### 2️⃣ Movimentação Recente (Venda OU Compra)
**REGRA**: Considera "recente" como dentro dos últimos 90 dias.
- ✅ **Tem venda recente** → APROVADO (entra visível)
- ✅ **Tem compra recente** → APROVADO (entra visível)
- ⚠️ **SEM venda/compra recente** → Verifica próximo requisito...

### 3️⃣ Estoque Zerado com Atividade Recente
**REGRA**: Produto sem estoque mas com atividade recente aguarda reposição.
- 📋 **Estoque = 0** E **venda/compra recente** → EM ANÁLISE
- Funcionalidade: "Produtos Em Análise" (acesso staff only)
- Ação: Botão "Voltar Para Venda" disponível

### 4️⃣ Estoque Zerado sem Atividade Recente
**REGRA**: Produto sem estoque E sem movimentação recente.
- ❌ **Estoque = 0** E **SEM atividade recente** → REJEITADO
- Produto **NÃO entra no sistema**

---

## 🔄 Fluxo de Decisão Automatizado

```
PRODUTO
  │
  ├─ 1. Tem preço de venda válido?
  │   └─ NÃO → REJEITADO ❌ (FIM)
  │   └─ SIM → Continua...
  │
  ├─ 2. Teve venda recente OU compra recente? (últimos 90 dias)
  │   └─ SIM → APROVADO ✅
  │   │         • is_visible = true
  │   │         • Entra no catálogo para clientes
  │   └─ NÃO → Continua...
  │
  ├─ 3. Tem estoque atual > 0?
  │   └─ SIM → APROVADO ✅
  │   │         • is_visible = true
  │   └─ NÃO → REJEITADO ❌
  │             • is_visible = false
  │             • Não entra no sistema
  │             • Motivo: "Sem venda/compra recente e sem estoque"
  │
  ├─ 4. Situação Especial: Estoque = 0 com atividade recente
      └─ Vai para EM ANÁLISE 📋
          • validation_status = 'pending_analysis'
          • is_visible = false
          • Aparece na seção "Produtos Em Análise" (staff only)
          • Aguarda decisão manual do staff
```

---

## 📊 Status de Validação

| Status | Significado | Visível para Clientes? | Ação |
|--------|-------------|------------------------|------|
| `approved` | Produto passou em todos os requisitos | ✅ Sim | Aparece no catálogo |
| `pending_analysis` | Estoque zerado mas com atividade recente | ❌ Não | Aguarda ação do staff |
| `rejected` | Não passou na validação | ❌ Não | Não entra no sistema |

---

## 📦 Status de Estoque

| Status | Condição | Cor no Sistema |
|--------|----------|----------------|
| `in_stock` | current_stock > 10 | Verde |
| `low_stock` | current_stock entre 1 e 10 | Amarelo |
| `out_of_stock` | current_stock = 0 | Vermelho |

---

## 🚀 Como Importar Produtos

### Formato dos Dados Brutos (dos PDFs)

```typescript
{
  descricao: string,        // Nome do produto
  oferta?: string | number, // Preço de oferta (opcional)
  venda: string | number,   // Preço de venda (obrigatório)
  estAtual: string | number, // Estoque atual
  dtaVenda?: string,        // Data última venda (DD/MM/YYYY)
  dtaCompra?: string        // Data última compra (DD/MM/YYYY)
}
```

### Código de Importação

```typescript
import { importProducts, RawProductData } from '@/lib/productImporter';

// Seus dados extraídos dos PDFs
const produtosAco: RawProductData[] = [
  {
    descricao: 'Patinho Bovino kg',
    oferta: '39.90',
    venda: '44.90',
    estAtual: '15',
    dtaVenda: '28/05/2026',
    dtaCompra: '25/05/2026'
  },
  // ... mais produtos
];

// Executar importação
const resultado = await importProducts(produtosAco, 'acougue');

console.log('Total:', resultado.total);
console.log('Aprovados:', resultado.approved);
console.log('Em Análise:', resultado.pendingAnalysis);
console.log('Rejeitados:', resultado.rejected);
```

---

## 🎯 Categorias e Subcategorias

### Estrutura Hierárquica

```
Mercearia
├── Mercearia Doce
└── Mercearia Salgada

Bebidas
├── Bebidas alcoólicas
│   ├── Cervejas
│   ├── Vinhos
│   └── Destilados
└── Bebidas não alcoólicas
    ├── Refrigerantes
    ├── Sucos
    └── Águas

Açougue
├── Carnes Bovinas
├── Carnes Suínas
├── Carnes de Frango
├── Peixes
├── Miúdos
└── Embutidos

Frios e Laticínios
├── Queijos
├── Presuntos
├── Iogurtes
└── Leites

Perfumaria
├── Higiene Pessoal
├── Amaciantes
├── Lava Roupas
└── Sabonetes
```

### Categorização Automática

O sistema detecta automaticamente a subcategoria baseada em palavras-chave no nome do produto:

- **Açougue**: "bovina", "patinho", "maminha" → Carnes Bovinas
- **Açougue**: "frango", "peito", "coxa" → Carnes de Frango
- **Bebidas**: "cerveja" → Cervejas
- **Bebidas**: "vinho" → Vinhos
- **Mercearia**: "arroz", "feijão" → Mercearia Salgada
- **Mercearia**: "chocolate", "doce" → Mercearia Doce

---

## 👥 Acesso por Perfil de Usuário

| Perfil | Ver Produtos Aprovados | Ver Produtos Em Análise | Aprovar/Rejeitar Produtos |
|--------|------------------------|-------------------------|---------------------------|
| `client` | ✅ Sim | ❌ Não | ❌ Não |
| `staff` | ✅ Sim | ✅ Sim | ✅ Sim |
| `delivery` | ✅ Sim | ✅ Sim | ❌ Não |
| `adm` | ✅ Sim | ✅ Sim | ✅ Sim |

---

## 🔐 Segurança (Row Level Security)

### Políticas Implementadas

1. **Clientes**: Veem APENAS produtos `approved`, `is_visible=true` e com estoque
2. **Staff/Delivery/Adm**: Veem TODOS os produtos (incluindo pendentes)
3. **Criação/Edição**: Apenas staff e admin
4. **Deleção**: Apenas admin

---

## 📱 Página: Produtos Em Análise

### URL
`/analise`

### Acesso
- ✅ Staff
- ✅ Administrador
- ❌ Clientes (redirecionados para /)
- ❌ Delivery (visualização apenas)

### Funcionalidades

1. **Filtros**:
   - Em Análise (pendentes)
   - Sem Estoque
   - Todos

2. **Informações Exibidas**:
   - Nome e imagem do produto
   - Categoria
   - Status de validação
   - Status de estoque
   - Preço de venda e oferta
   - Data da última venda
   - Data da última compra
   - Notas de validação

3. **Ações**:
   - **Voltar Para Venda**: Aprova produto manualmente
   - **Rejeitar**: Rejeita produto com motivo

---

## 🔧 Manutenção e Operação

### Atualizar Definição de "Recente"

Altere a constante em `src/lib/productValidation.ts`:
```typescript
const RECENT_DAYS_THRESHOLD = 90; // Alterar para dias desejados
```

### Consultar Produtos Manualmente

```sql
-- Produtos aprovados visíveis
SELECT * FROM products
WHERE validation_status = 'approved'
  AND is_visible = true
  AND stock_status IN ('in_stock', 'low_stock');

-- Produtos em análise
SELECT * FROM products
WHERE validation_status = 'pending_analysis';

-- Produtos sem estoque com venda recente
SELECT * FROM products
WHERE stock_status = 'out_of_stock'
  AND last_sale_date > NOW() - INTERVAL '90 days';
```

---

## 📞 Próximos Passos

1. **Fornecer os 5 arquivos PDF** com os dados dos produtos:
   - ProdutosAco.pdf
   - ProdutosBeb.pdf
   - ProdutosPerf.pdf
   - ProdutosMercDoce.pdf
   - ProdutosMercSalg.pdf

2. **Aguardar processamento**: O sistema aplicará validação automática

3. **Staff revisa produtos em análise**: Acessar `/analise` e decidir

4. **Clientes visualizam catálogo**: Apenas produtos aprovados e com estoque

---

## ✨ Recursos Adicionais

- **Sistema de Ofertas**: Produtos com `offer_price` ficam em destaque automaticamente
- **Validação de Imagens**: Estrutura preparada para garantir correspondência
- **Histórico de Validação**: `validation_notes` registra todas as decisões
- **Zero Data Loss**: Produtos rejeitados são registrados com motivo (não perdidos)
