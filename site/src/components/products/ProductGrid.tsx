'use client';

interface Product {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  weight: string;
  image: string;
  category: string;
  discountBadge?: string;
  isOffer: boolean;
}

interface ProductGridProps {
  currentCategory: string;
  onlyOffers?: boolean;
  onAddToCart: (product: { id: number; name: string; price: number; weight: string; image: string }) => void;
}

export default function ProductGrid({ currentCategory, onlyOffers = false, onAddToCart }: ProductGridProps) {
  const products: Product[] = [
    { id: 11, name: 'Alcatra Bovina em Bifes Fresh', price: 44.90, oldPrice: 49.90, weight: '1kg', image: '🥩', category: 'acougue', discountBadge: 'Premium', isOffer: true },
    { id: 12, name: 'Filé de Peito de Frango Sadia', price: 19.98, weight: '1kg', image: '🍗', category: 'acougue', isOffer: false },
    { id: 13, name: 'Costela Suína para Churrasco', price: 29.90, weight: '1kg', image: '🥓', category: 'acougue', discountBadge: 'Oferta', isOffer: true },
    { id: 1, name: 'Arroz Integral Tipo 1 Camil', price: 18.90, oldPrice: 22.50, weight: '1kg', image: '🌾', category: 'mercearia', discountBadge: '16% OFF', isOffer: true },
    { id: 2, name: 'Leite Integral de Caixinha', price: 5.49, weight: '1L', image: '🥛', category: 'mercearia', isOffer: false },
    { id: 3, name: 'Café Torrado e Moído Pilão', price: 16.35, oldPrice: 19.90, weight: '500g', image: '☕', category: 'mercearia', discountBadge: 'Oferta', isOffer: true },
    { id: 4, name: 'Biscoito Recheado Chocolate', price: 3.19, weight: '140g', image: '🍪', category: 'mercearia', isOffer: false },
    { id: 5, name: 'Azeite de Oliva Extra Virgem', price: 42.90, weight: '500ml', image: '🍾', category: 'mercearia', isOffer: false },
    { id: 6, name: 'Detergente Líquido Ypê Neutro', price: 2.45, weight: '500ml', image: '🧼', category: 'limpeza', isOffer: false },
    { id: 7, name: 'Sabão em Pó Omo Concentrado', price: 15.89, oldPrice: 18.40, weight: '800g', image: '📦', category: 'limpeza', discountBadge: '-R$ 2,51', isOffer: true },
    { id: 8, name: 'Suco de Uva Integral Garrafa', price: 14.20, weight: '1L', image: '🍇', category: 'bebidas', isOffer: false },
    { id: 9, name: 'Banana Prata Selecionada', price: 6.99, weight: '1kg', image: '🍌', category: 'hortifruti', isOffer: false },
  ];

  const filteredProducts = onlyOffers
    ? products.filter(p => p.isOffer)
    : currentCategory === 'todas'
      ? products
      : products.filter(p => p.category === currentCategory);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {filteredProducts.map((product) => (
        <div 
          key={product.id}
          className="group relative bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-xl hover:border-orange-100 transition-all duration-300 flex flex-col justify-between"
        >
          {product.discountBadge && (
            <span className="absolute top-3 left-3 z-10 bg-red-500 text-white font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              {product.discountBadge}
            </span>
          )}

          <div className="w-full h-40 bg-gray-50 rounded-xl mb-4 flex items-center justify-center text-6xl select-none group-hover:scale-105 transition-transform duration-200">
            <span>{product.image}</span>
          </div>

          <div className="flex-grow flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-gray-400 block mb-1">{product.weight}</span>
              <h3 className="text-sm font-bold text-gray-800 line-clamp-2 h-10 leading-tight">
                {product.name}
              </h3>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-1.5 h-9">
                {product.oldPrice && (
                  <span className="text-xs font-medium text-gray-400 line-through">
                    R$ {product.oldPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-lg font-extrabold text-orange-600">
                  R$ {product.price.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => onAddToCart({ id: product.id, name: product.name, price: product.price, weight: product.weight, image: product.image })}
                className="w-full mt-2 bg-orange-50 text-orange-700 font-bold text-xs py-2.5 px-4 rounded-xl border border-orange-200 hover:bg-orange-600 hover:text-white hover:border-transparent transition-all duration-200 flex items-center justify-center gap-1 shadow-sm active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                Adicionar
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}