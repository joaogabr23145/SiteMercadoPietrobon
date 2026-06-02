'use client';

export default function Banner() {
  return (
    <div className="w-full rounded-3xl overflow-hidden shadow-lg border border-gray-100 bg-orange-600 relative aspect-[16/9] md:aspect-[3/1] max-h-[380px]">
      <img 
        src="/image_d7e894.jpg" 
        alt="Terça e Quarta do Hortifrúti Pietrobon" 
        className="w-full h-full object-cover object-center select-none"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      {/* Fallback visual */}
      <div className="absolute inset-0 flex flex-col justify-center px-8 text-white bg-gradient-to-r from-orange-600 to-transparent -z-10">
        <span className="bg-amber-400 text-orange-950 font-black text-xs px-3 py-1 rounded-full w-fit uppercase tracking-wider mb-2">
          Ofertas Especiais
        </span>
        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Pietrobon Supermercado</h2>
        <p className="text-sm text-orange-100 mt-1 max-w-sm">Peça pelo Delivery: (62) 3578-3591</p>
      </div>
    </div>
  );
}