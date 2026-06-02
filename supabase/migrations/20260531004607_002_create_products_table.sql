/*
  # Criar tabela de produtos com sistema de validação

  1. Novas Tabelas
    - `products`
      - `id` (uuid, primary key)
      - `name` (text, nome do produto)
      - `slug` (text, identificador único para URL)
      - `description` (text, descrição do produto)
      - `category_id` (uuid, categoria do produto)
      - `image_url` (text, imagem do produto)
      - `offer_price` (decimal, preço de oferta - pode ser NULL)
      - `sale_price` (decimal, preço de venda - obrigatório para entrar no sistema)
      - `current_stock` (decimal, estoque atual)
      - `last_sale_date` (date, data da última venda)
      - `last_purchase_date` (date, data da última compra)
      - `validation_status` (enum, status da validação: approved, pending_analysis, rejected)
      - `validation_notes` (text, notas sobre a validação)
      - `is_visible` (boolean, produto visível para clientes)
      - `is_featured` (boolean, produto em destaque)
      - `stock_status` (enum, status do estoque: in_stock, out_of_stock, low_stock)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Status de Validação
    - `approved`: Produto passou nos 4 requisitos obrigatórios e está visível
    - `pending_analysis`: Produto não passou em algum requisito e precisa revisão staff
    - `rejected`: Produto recusado (dados inválidos ou sem venda/compra recente)

  3. Status de Estoque
    - `in_stock`: Produto com estoque atual > 0
    - `out_of_stock`: Produto com estoque = 0
    - `low_stock`: Produto com estoque baixo (configurável)

  4. Regras de Negócio Importantes
    - Obrigatório: Produto deve ter venda recente OU compra recente
    - Obrigatório: Produto deve ter preço de venda
    - Se estoque = 0 mas tem venda recente: vai para "Produtos Em Análise" (staff only)
    - Se estoque = 0 e não tem atividade recente: não entra no sistema

  5. Segurança
    - Habilitar RLS na tabela `products`
    - Clientes veem apenas produtos aprovados e visíveis
    - Staff/Admin veem todos os produtos incluindo pendentes
*/

CREATE TYPE validation_status AS ENUM ('approved', 'pending_analysis', 'rejected');
CREATE TYPE stock_status AS ENUM ('in_stock', 'out_of_stock', 'low_stock');

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  image_url text DEFAULT '',
  
  -- Preços
  offer_price decimal(10,2),
  sale_price decimal(10,2) NOT NULL,
  
  -- Estoque e movimentação
  current_stock decimal(10,2) DEFAULT 0,
  last_sale_date date,
  last_purchase_date date,
  
  -- Validação
  validation_status validation_status DEFAULT 'pending_analysis',
  validation_notes text DEFAULT '',
  
  -- Visibilidade
  is_visible boolean DEFAULT false,
  is_featured boolean DEFAULT false,
  stock_status stock_status DEFAULT 'out_of_stock',
  
  -- Auditoria
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Política: Clientes veem apenas produtos aprovados e visíveis
CREATE POLICY "Clientes veem produtos aprovados e visíveis"
  ON products FOR SELECT
  TO public
  USING (
    validation_status = 'approved' 
    AND is_visible = true 
    AND stock_status IN ('in_stock', 'low_stock')
  );

-- Política: Staff e Admin veem todos os produtos
CREATE POLICY "Staff e admin veem todos os produtos"
  ON products FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm', 'delivery')
    )
  );

-- Política: Apenas staff/admin podem criar produtos
CREATE POLICY "Staff e admin podem criar produtos"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm')
    )
  );

-- Política: Apenas staff/admin podem atualizar produtos
CREATE POLICY "Staff e admin podem atualizar produtos"
  ON products FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm')
    )
  );

-- Política: Apenas admin podem deletar produtos
CREATE POLICY "Admin podem deletar produtos"
  ON products FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' = 'adm'
    )
  );

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_validation_status ON products(validation_status);
CREATE INDEX IF NOT EXISTS idx_products_is_visible ON products(is_visible);
CREATE INDEX IF NOT EXISTS idx_products_stock_status ON products(stock_status);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Função para calcular automaticamente o status do estoque
CREATE OR REPLACE FUNCTION update_stock_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.current_stock <= 0 THEN
    NEW.stock_status := 'out_of_stock'::stock_status;
  ELSIF NEW.current_stock < 10 THEN
    NEW.stock_status := 'low_stock'::stock_status;
  ELSE
    NEW.stock_status := 'in_stock'::stock_status;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_products_stock_status
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_stock_status();