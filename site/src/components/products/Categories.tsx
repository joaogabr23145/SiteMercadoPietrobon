'use client';

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface CategoriesProps {
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  showStaffOption?: boolean;
}

export default function Categories({ activeCategory, onSelectCategory, showStaffOption = false }: CategoriesProps) {
  const categories: Category[] = [];

  if (showStaffOption) {
    categories.push({ id: 'pedidos-pendentes', name: 'Pedidos Pendentes', icon: '📋' });
  }

  categories.push(
    { id: 'todas',                name: 'Todos os Produtos',     icon: '✨' },
    { id: 'acougue',              name: 'Açougue',               icon: '🥩' },
    { id: 'mercearia',            name: 'Mercearia',             icon: '🌾' },
    { id: 'bebidas',              name: 'Bebidas',               icon: '🧃' },
    { id: 'frios-laticinios',     name: 'Frios e Laticínios',    icon: '🧀' },
    { id: 'perfumaria',           name: 'Perfumaria',            icon: '🧼' },
    { id: 'hortifruti',           name: 'Hortifruti',            icon: '🥦' },
    { id: 'bazar',                name: 'Bazar',                 icon: '🏪' },
    { id: 'padaria',              name: 'Padaria e Confeitaria', icon: '🍞' },
  );

  if (showStaffOption) {
    categories.push({ id: 'analise', name: 'Em Análise', icon: '🔍' });
  }

  return (
    <div className="w-full">
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Navegue por seções</h3>
      <div className="flex items-center gap-3 overflow-x-auto pb-3 scrollbar-none snap-x">
        {categories.map((cat) => {
          const isActive     = activeCategory === cat.id;
          const isPendingTab = cat.id === 'pedidos-pendentes';
          const isAnaliseTab = cat.id === 'analise';

          return (
            <button
              key={cat.id}
              onClick={() => {
                if (isAnaliseTab) {
                  window.location.href = '/analise';
                } else {
                  onSelectCategory(cat.id);
                }
              }}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl font-bold text-sm whitespace-nowrap snap-start border transition-all duration-200 shadow-sm ${
                isActive
                  ? 'bg-orange-600 text-white border-transparent scale-105 shadow-md'
                  : isPendingTab
                    ? 'bg-amber-50 border-amber-300 text-amber-950 font-black animate-pulse'
                    : isAnaliseTab
                      ? 'bg-purple-50 border-purple-300 text-purple-800 font-black'
                      : 'bg-white text-gray-700 border-gray-100 hover:border-orange-200 hover:bg-orange-50/50'
              }`}
            >
              <span className="text-xl">{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}