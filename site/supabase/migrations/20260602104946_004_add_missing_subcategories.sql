/*
  # Adicionar subcategorias faltantes

  1. Novas Subcategorias para Açougue
  2. Novas Subcategorias para Mercearia Salgada
  3. Novas Subcategorias para Bebidas
  4. Novas Subcategorias para Frios e Laticínios
  5. Novas Subcategorias para Perfumaria
  6. Novas Categorias Principais: Hortifruti, Utensílios, Padaria
*/

-- ============ AÇOUGUE: Aves ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Aves', 'aves', id, 4
FROM categories WHERE slug = 'acougue'
ON CONFLICT (slug) DO NOTHING;

-- ============ MERCEARIA SALGADA: Subcategorias ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Arroz', 'arroz', id, 1
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Feijão', 'feijao', id, 2
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Farinhas', 'farinhas', id, 3
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Azeitonas', 'azeitonas', id, 4
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Biscoitos', 'biscoitos', id, 5
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Achocolatados', 'achocolatados', id, 6
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Doces', 'doces-mercearia', id, 7
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Temperos', 'temperos', id, 8
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Cafés', 'cafes', id, 9
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Enlatados', 'enlatados', id, 10
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Azeites', 'azeites', id, 11
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Salgadinhos', 'salgadinhos', id, 12
FROM categories WHERE slug = 'mercearia-salgada'
ON CONFLICT (slug) DO NOTHING;

-- ============ BEBIDAS NÃO ALCOÓLICAS: Subcategorias ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Suplementos Líquidos', 'suplementos-liquidos', id, 4
FROM categories WHERE slug = 'bebidas-nao-alcoolicas'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Energéticos', 'energeticos', id, 5
FROM categories WHERE slug = 'bebidas-nao-alcoolicas'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Água de Coco', 'agua-coco', id, 6
FROM categories WHERE slug = 'bebidas-nao-alcoolicas'
ON CONFLICT (slug) DO NOTHING;

-- ============ BEBIDAS ALCOÓLICAS: Whiskys ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Whiskys', 'whiskys', id, 4
FROM categories WHERE slug = 'bebidas-alcoolicas'
ON CONFLICT (slug) DO NOTHING;

-- ============ FRIOS E LATICÍNIOS: Subcategorias ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Cremes de Leite', 'cremes-leite', id, 5
FROM categories WHERE slug = 'frios-laticinios'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Leites Condensados', 'leites-condensados', id, 6
FROM categories WHERE slug = 'frios-laticinios'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Bebidas Lácteas', 'bebidas-lacteas', id, 7
FROM categories WHERE slug = 'frios-laticinios'
ON CONFLICT (slug) DO NOTHING;

-- ============ PERFUMARIA: Subcategorias ============
INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Higiene Bucal', 'higiene-bucal', id, 5
FROM categories WHERE slug = 'perfumaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Absorventes', 'absorventes', id, 6
FROM categories WHERE slug = 'perfumaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Papéis Higiênicos', 'papeis-higienicos', id, 7
FROM categories WHERE slug = 'perfumaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Xampus e Condicionadores', 'xampus-condicionadores', id, 8
FROM categories WHERE slug = 'perfumaria'
ON CONFLICT (slug) DO NOTHING;

-- ============ NOVA CATEGORIA: HORTIFRUTI ============
INSERT INTO categories (name, slug, parent_id, is_active, sort_order) VALUES
('Hortifruti', 'hortifruti', NULL, true, 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Frutas', 'frutas', id, 1
FROM categories WHERE slug = 'hortifruti'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Verduras', 'verduras', id, 2
FROM categories WHERE slug = 'hortifruti'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Processados', 'processados', id, 3
FROM categories WHERE slug = 'hortifruti'
ON CONFLICT (slug) DO NOTHING;

-- ============ NOVA CATEGORIA: UTENSÍLIOS ============
INSERT INTO categories (name, slug, parent_id, is_active, sort_order) VALUES
('Utensílios', 'utensilios', NULL, true, 7)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Utensílios de Cozinha', 'utensilios-cozinha', id, 1
FROM categories WHERE slug = 'utensilios'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Utensílios de Casa', 'utensilios-casa', id, 2
FROM categories WHERE slug = 'utensilios'
ON CONFLICT (slug) DO NOTHING;

-- ============ NOVA CATEGORIA: PADARIA ============
INSERT INTO categories (name, slug, parent_id, is_active, sort_order) VALUES
('Padaria', 'padaria', NULL, true, 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Pães', 'paes', id, 1
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Bolos', 'bolos', id, 2
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Tortas', 'tortas', id, 3
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Doces da Padaria', 'doces-padaria', id, 4
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Sobremesas', 'sobremesas', id, 5
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Salgados', 'salgados', id, 6
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, parent_id, sort_order)
SELECT 'Quitandas', 'quitandas', id, 7
FROM categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;