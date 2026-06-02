/*
  # Inserir categorias principais e subcategorias

  1. Categorias Principais
    - Mercearia
    - Bebidas
    - Açougue
    - Frios e Laticínios
    - Perfumaria

  2. Subcategorias
    Cada categoria principal terá suas subcategorias específicas conforme especificação

  3. Estrutura Hierárquica
    - Mercearia
      - Mercearia Doce
      - Mercearia Salgada
    - Bebidas
      - Bebidas alcoólicas
        - Cervejas
        - Vinhos
        - Destilados
      - Bebidas não alcoólicas
        - Refrigerantes
        - Sucos
        - Águas
    - Açougue
      - Carnes Bovinas
      - Carnes Suínas
      - Carnes de Frango
      - Peixes
      - Miúdos
      - Embutidos
    - Frios e Laticínios
      - Queijos
      - Presuntos
      - Iogurtes
      - Leites
    - Perfumaria
      - Higiene Pessoal
      - Amaciantes
      - Lava Roupas
      - Sabonetes

  4. Imagens
    Cada categoria principal terá uma imagem ilustrativa
*/

-- Inserir categorias principais
INSERT INTO categories (name, slug, parent_id, image_url, sort_order) VALUES
('Mercearia', 'mercearia', NULL, '/categorias/mercearia.png', 1),
('Bebidas', 'bebidas', NULL, '/categorias/bebidas.png', 2),
('Açougue', 'acougue', NULL, '/categorias/acougue.png', 3),
('Frios e Laticínios', 'frios-laticinios', NULL, '/categorias/frios.png', 4),
('Perfumaria', 'perfumaria', NULL, '/categorias/perfumaria.png', 5);

-- Subcategorias de Mercearia
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Mercearia Doce', 'mercearia-doce', id, 1
FROM categories WHERE slug = 'mercearia';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Mercearia Salgada', 'mercearia-salgada', id, 2
FROM categories WHERE slug = 'mercearia';

-- Subcategorias de Bebidas
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Bebidas alcoólicas', 'bebidas-alcoolicas', id, 1
FROM categories WHERE slug = 'bebidas';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Bebidas não alcoólicas', 'bebidas-nao-alcoolicas', id, 2
FROM categories WHERE slug = 'bebidas';

-- Sub-subcategorias de Bebidas alcoólicas
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Cervejas', 'cervejas', id, 1
FROM categories WHERE slug = 'bebidas-alcoolicas';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Vinhos', 'vinhos', id, 2
FROM categories WHERE slug = 'bebidas-alcoolicas';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Destilados', 'destilados', id, 3
FROM categories WHERE slug = 'bebidas-alcoolicas';

-- Sub-subcategorias de Bebidas não alcoólicas
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Refrigerantes', 'refrigerantes', id, 1
FROM categories WHERE slug = 'bebidas-nao-alcoolicas';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Sucos', 'sucos', id, 2
FROM categories WHERE slug = 'bebidas-nao-alcoolicas';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Águas', 'aguas', id, 3
FROM categories WHERE slug = 'bebidas-nao-alcoolicas';

-- Subcategorias de Açougue
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Carnes Bovinas', 'carnes-bovinas', id, 1
FROM categories WHERE slug = 'acougue';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Carnes Suínas', 'carnes-suinas', id, 2
FROM categories WHERE slug = 'acougue';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Carnes de Frango', 'carnes-frango', id, 3
FROM categories WHERE slug = 'acougue';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Peixes', 'peixes', id, 4
FROM categories WHERE slug = 'acougue';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Miúdos', 'miudos', id, 5
FROM categories WHERE slug = 'acougue';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Embutidos', 'embutidos', id, 6
FROM categories WHERE slug = 'acougue';

-- Subcategorias de Frios e Laticínios
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Queijos', 'queijos', id, 1
FROM categories WHERE slug = 'frios-laticinios';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Presuntos', 'presuntos', id, 2
FROM categories WHERE slug = 'frios-laticinios';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Iogurtes', 'iogurtes', id, 3
FROM categories WHERE slug = 'frios-laticinios';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Leites', 'leites', id, 4
FROM categories WHERE slug = 'frios-laticinios';

-- Subcategorias de Perfumaria
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Higiene Pessoal', 'higiene-pessoal', id, 1
FROM categories WHERE slug = 'perfumaria';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Amaciantes', 'amaciantes', id, 2
FROM categories WHERE slug = 'perfumaria';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Lava Roupas', 'lava-roupas', id, 3
FROM categories WHERE slug = 'perfumaria';

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Sabonetes', 'sabonetes', id, 4
FROM categories WHERE slug = 'perfumaria';