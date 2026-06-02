'use client';

interface NavbarProps {
  cartCount: number;
  onCartClick: () => void;
  onLoginClick: () => void;
  onAddressClick: () => void;
  onOrdersClick: () => void;
  userName: string | null;
  selectedAddress: string | null;
  userRole: 'client' | 'staff' | 'delivery' | 'adm';
}

function LogoIcon({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 30 Q20 18 32 18 L76 18 Q94 18 94 36 Q94 54 76 54 L46 54 L46 76 Q46 88 34 88 Q22 88 22 76 L22 54"
        stroke="#E8590C" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="44" cy="102" r="9" fill="#E8590C" />
      <circle cx="72" cy="102" r="9" fill="#E8590C" />
      <path d="M22 54 L46 54" stroke="#E8590C" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export default function Navbar({
  cartCount, onCartClick, onLoginClick, onAddressClick, onOrdersClick,
  userName, selectedAddress, userRole
}: NavbarProps) {
  const isEmployee = userRole === 'staff' || userRole === 'delivery' || userRole === 'adm';
  const canImport  = userRole === 'staff' || userRole === 'adm';

  return (
    <nav className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">

        <div className="flex items-center gap-2.5 cursor-pointer flex-shrink-0" onClick={() => window.location.href = '/'}>
          <LogoIcon size={34} />
          <div className="leading-none hidden sm:block">
            <p className="text-[8px] font-bold tracking-[3px] text-gray-400 uppercase">Supermercado</p>
            <p className="text-xl font-black text-gray-900 tracking-tight" style={{ fontFamily: 'Georgia, serif' }}>Pietrobon</p>
          </div>
        </div>

        <button onClick={onAddressClick}
          className="flex-1 max-w-md bg-gray-50 border border-gray-200 rounded-full px-4 py-2 flex items-center gap-2 hover:bg-gray-100 transition-all">
          <span className="text-orange-600 text-sm">📍</span>
          <div className="text-left overflow-hidden">
            <p className="text-[9px] font-bold text-gray-400 uppercase leading-none tracking-wider">Entregar em</p>
            <p className="text-xs font-bold text-gray-700 truncate">{selectedAddress || 'Selecionar Endereço'}</p>
          </div>
        </button>

        <div className="flex items-center gap-2">

          {userName && canImport && (
            <button
              onClick={() => window.location.href = '/admin/importar-pdf'}
              className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-full hover:opacity-90 transition text-xs font-black uppercase tracking-tight text-white"
              style={{ background: '#7c3aed' }}
            >
              📥 Importar PDF
            </button>
          )}

          {userName && canImport && (
            <button
              onClick={() => window.location.href = '/admin/carrossel'}
              className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-full hover:opacity-90 transition text-xs font-black uppercase tracking-tight text-white"
              style={{ background: '#059669' }}
            >
              🖼️ Carrossel
            </button>
          )}

          {userName && isEmployee && (
            <button
              onClick={() => window.location.href = '/admin/clientes'}
              className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-full hover:opacity-90 transition text-xs font-black uppercase tracking-tight text-white"
              style={{ background: '#0891b2' }}
            >
              👥 Clientes
            </button>
          )}

          {userName && isEmployee && (
            <button onClick={onOrdersClick}
              className="hidden md:flex items-center gap-2 bg-orange-50 text-orange-700 border border-orange-200 px-4 py-2 rounded-full hover:bg-orange-100 transition-all text-xs font-black uppercase tracking-tight">
              📦 Painel
            </button>
          )}

          <div className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-full cursor-pointer hover:bg-gray-800 transition-all"
            onClick={onLoginClick}>
            <span className="text-sm">👤</span>
            <span className="text-xs font-bold whitespace-nowrap">
              {userName ? `Sair (${userName.split(' ')[0]})` : 'Entrar'}
            </span>
          </div>

          <button onClick={onCartClick}
            className="bg-orange-600 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-orange-700 transition-all shadow-md shadow-orange-200 text-xs font-bold">
            🛍️
            <span className="bg-white/20 rounded-full px-2 py-0.5 text-[11px] font-black">{cartCount}</span>
          </button>

        </div>
      </div>
    </nav>
  );
}