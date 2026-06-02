/*
  # Criar tabela de categorias hierárquicas

  1. Novas Tabelas
    - `categories`
      - `id` (uuid, primary key)
      - `name` (text, nome da categoria)
      - `slug` (text, identificador único para URL)
      - `parent_id` (uuid, referência para categoria pai - permite hierarquia)
      - `image_url` (text, imagem da categoria)
      - `is_active` (boolean, categoria ativa/inativa)
      - `sort_order` (integer, ordem de exibição)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `categories`
    - Políticas para leitura pública (categorias ativas)
    - Políticas para escrita apenas para staff/admin

  3. Notas Importantes
    - O campo parent_id permite criar hierarquia ilimitada de subcategorias
    - Quando parent_id é NULL, é uma categoria raiz
    - O slug é único e usado para URLs amigáveis
    - sort_order controla a ordem de exibição no frontend
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  parent_id uuid REFERENCES categories(id) ON DELETE CASCADE,
  image_url text DEFAULT '',
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Política: Qualquer pessoa pode ver categorias ativas
CREATE POLICY "Categorias ativas são visíveis para todos"
  ON categories FOR SELECT
  TO public
  USING (is_active = true);

-- Política: Apenas usuários autenticados staff/admin podem criar categorias
CREATE POLICY "Staff e admin podem criar categorias"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm')
    )
  );

-- Política: Apenas staff/admin podem atualizar categorias
CREATE POLICY "Staff e admin podem atualizar categorias"
  ON categories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm')
    )
  );

-- Política: Apenas staff/admin podem deletar categorias
CREATE POLICY "Staff e admin podem deletar categorias"
  ON categories FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND raw_app_meta_data->>'role' IN ('staff', 'adm')
    )
  );

-- Índice para melhor performance em consultas por parent_id
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);

-- Índice para consultas por slug
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);

-- Índice para consultas por categorias ativas
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();