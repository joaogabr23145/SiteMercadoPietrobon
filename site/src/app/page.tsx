'use client';

import { useState, useEffect } from 'react';
import Navbar from "@/components/layout/Navbar";
import Categories from "@/components/products/Categories";
import Carousel from "@/components/layout/Carousel";
import { supabase } from '../lib/supabase';


interface Product {
  id: number;
  name: string;
  price: number;
  weight: string;
  image: string;
  category: string;
  isOffer?: boolean;
  isByKg?: boolean; 
}

interface CartItem extends Product {
  quantity: number; 
}

interface Order {
  id: string;
  date: string;
  timestamp: number; 
  customerName: string;
  customerEmail: string;
  customerPhone?: string; 
  address: string;
  items: CartItem[];
  total: number;
  payment: string;
  status: 'Pendente' | 'Em Rota' | 'Entregue';
}

const IMGS = {
  // Hortifruti
  tomate: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=60',
  banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&auto=format&fit=crop&q=60',
  alface: 'https://images.unsplash.com/photo-1622484211148-71749c40dbfa?w=400&auto=format&fit=crop&q=60',
  batata: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&auto=format&fit=crop&q=60',
  maca: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&auto=format&fit=crop&q=60',
  cebola: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400&auto=format&fit=crop&q=60',
  abacaxi: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&auto=format&fit=crop&q=60',
  cenoura: 'https://images.unsplash.com/photo-1598170845058-32b996a69f76?w=400&auto=format&fit=crop&q=60',
  abacate: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
  morango: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&auto=format&fit=crop&q=60',

  // Açougue e Peixaria
  alcatra: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmyagk_BK6Lwrph6GApUCcLzoB-9OLaduFdiMpHSnuYIczJNchCESNJ2X7GCbwez0yKaXEWmZORthpJIAEiVPkFhZmHZ2ABTgHXAUELIXq&s=10',
  frangoFile: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpNzaurgin_vBcGC1sahGBk28LPnG075kvEQ&s',
  costelaSuina: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMwpcdLXKPzangG5tXEF6-5stG4DRlh8LIfBZ24SWosN8oGo5GcUxX9RApREiJ15O2Zq9hYtMac72Gx6-qB91mulWvu8XaYbuB0y08q823kQ&s=10',
  filetMignon: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=400&auto=format&fit=crop&q=60',
  linguica: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&auto=format&fit=crop&q=60',
  salmao: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu7_Rc2IAUyfJXge7xEJ0k7eYbt0SVyvFQeg&s',
  coxaFrango: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&auto=format&fit=crop&q=60',
  carneMoida: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&auto=format&fit=crop&q=60',

  // Mercearia (Fotos literais dos grãos/produtos)
  arroz: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac?w=400&auto=format&fit=crop&q=60',
  cafe: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=400&auto=format&fit=crop&q=60',
  feijao: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpv6GAyz0JEpUiVqzw67u664NGnfz58GvJ3w&s',
  azeite: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&auto=format&fit=crop&q=60',
  macarrao: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400&auto=format&fit=crop&q=60',
  molhoTomate: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&auto=format&fit=crop&q=60',
  acucar: 'https://images.unsplash.com/photo-1621285094250-b3b44bdf9891?w=400&auto=format&fit=crop&q=60',
  sal: 'https://images.unsplash.com/photo-1596547609652-9cb5d8d736bb?w=400&auto=format&fit=crop&q=60',
  oleo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTGcm4cgYtksPol1AELDk1MaMp7suY5pBFqw&s',
  biscoito: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&auto=format&fit=crop&q=60',
  chocolate: 'https://images.unsplash.com/photo-1614088685112-0a760b71a3c8?w=400&auto=format&fit=crop&q=60',
  milho: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&auto=format&fit=crop&q=60',

  // Frios e Laticínios
  leite: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
  mucarela: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_GTsPj6okDcHU7BJngjDfWLiyrdj8CDQfSA&s',
  presunto: 'https://images.unsplash.com/photo-1615865417482-eb0393bf40ce?w=400&auto=format&fit=crop&q=60',
  manteiga: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&auto=format&fit=crop&q=60',
  iogurte: 'https://carrefourbrfood.vtexassets.com/arquivos/ids/185653010/iogurte-integral-nestle-tradicional-170g-1.jpg?v=638756709034770000',
  cremeLeite: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&auto=format&fit=crop&q=60',
  requeijao: 'https://images.unsplash.com/photo-1625944230945-1b7dd12bfddf?w=400&auto=format&fit=crop&q=60',
  queijoPrato: 'https://images.unsplash.com/photo-1552767059-ce182ead6c1b?w=400&auto=format&fit=crop&q=60',

  // Padaria
  paoFrances: 'https://static.wixstatic.com/media/8024f8_bac82cd0e1fd46a4966ef91db685dbf9~mv2.jpg/v1/fill/w_568,h_378,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/8024f8_bac82cd0e1fd46a4966ef91db685dbf9~mv2.jpg',
  paoForma: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=60',
  boloFuba: 'https://images.unsplash.com/photo-1605615714041-33160e2ce1c9?w=400&auto=format&fit=crop&q=60',
  croissant: 'https://panutti.com.br/resize/imagecache//d603105af9af1445f1ae97a3586e94f4.jpg',
  paoQueijo: 'https://images.unsplash.com/photo-1598112972721-a3f169f4cbcc?w=400&auto=format&fit=crop&q=60',
  rosquinha: 'https://images.unsplash.com/photo-1514517521153-1be72277b32f?w=400&auto=format&fit=crop&q=60',

  // Bebidas
  cocaCola: 'https://fortatacadista.vteximg.com.br/arquivos/ids/299392-1000-1000/2301822_7894900027013_BEB-REFRIG.COCA-COLA-2L-PET..jpg?v=637764859239570000',
  sucoUva: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&auto=format&fit=crop&q=60',
  aguaMineral: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=400&auto=format&fit=crop&q=60',
  guarana: 'https://supermercadobomdemais.com.br/wp-content/uploads/2020/05/Refrigerante-Guaran%C3%A1-Antarctica-2l.png',
  aguaCoco: 'https://images.unsplash.com/photo-1523905490680-928d2d142163?w=400&auto=format&fit=crop&q=60',
  sucoPescego: 'https://images.unsplash.com/photo-1613478881439-ce5bb31802ae?w=400&auto=format&fit=crop&q=60'
};
export default function Home() {
  
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(slug)')
        .eq('is_visible', true)
        .order('name');

      if (error) {
        console.error('Erro ao buscar produtos:', error.message);
        return;
      }

      const mapped: Product[] = (data || []).map((p: any) => {
        // sobe até a categoria raiz usando o slug da categoria pai
        const slug: string = p.categories?.slug || '';
        // slugs de subcategorias contêm o slug pai como prefixo (ex: "acougue-bovino")
        // pega a primeira parte antes do hífen para comparar com as abas
        const rootSlug = slug.split('-')[0] || slug;

        return {
          id: p.id,
          name: p.name,
          price: p.offer_price && p.offer_price > 0 ? p.offer_price : p.sale_price,
          weight: 'kg',
          image: p.image_url || '/public.png',
          category: slug,
          isOffer: p.offer_price && p.offer_price > 0,
          isByKg: true,
        };
      });

      setProducts(mapped);
    }

    fetchProducts();
  }, []);

  
   

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const [user, setUser] = useState<{ name: string; email: string; role: 'client' | 'staff' | 'delivery' | 'adm' } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Pix');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [customWeights, setCustomWeights] = useState<Record<number, string>>({});

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAddressOpen, setIsAddressOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState(''); 
  const [loginError, setLoginError] = useState('');
  const [checkoutPhone, setCheckoutPhone] = useState(''); 

  const [addressCep, setAddressCep] = useState('');
  const [addressStreet, setAddressStreet] = useState('');
  const [addressNum, setAddressNum] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [orders, setOrders] = useState<Order[]>([
    {
      id: "847291",
      date: new Date().toLocaleString('pt-BR'),
      timestamp: Date.now(),
      customerName: "Carlos Silva",
      customerEmail: "carlos@email.com",
      customerPhone: "(11) 98888-7777",
      address: "Rua das Flores, Nº 450 - Centro",
      items: [
        { id: 5, name: 'Alcatra Bovina Fresh', price: 44.90, weight: 'kg', image: IMGS.alcatra, category: 'acougue', quantity: 1, isByKg: true }
      ],
      total: 44.90,
      payment: 'Pix',
      status: 'Pendente'
    }
  ]);
 


  const [invoiceData, setInvoiceData] = useState<Order | null>(null);

  // ⚠️ SUBSTITUA COM A URL QUE VOCÊ COPIOU DO MOCKAPI
  const API_URL = 'https://6a1abd6ebc2f944754929eee.mockapi.io/SMerc/v1/orders';

// Sincroniza os pedidos com o banco de dados online a cada 8 segundos
useEffect(() => {
  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL);
      if (res.ok) {
        const data = await res.json();
        // Inverte a ordem para que os pedidos mais recentes apareçam primeiro
        setOrders(data.reverse());
      }
    } catch (err) {
      console.error("Erro ao buscar pedidos do servidor:", err);
    }
  };

  fetchOrders(); // Busca imediatamente ao carregar
  const interval = setInterval(fetchOrders, 8000); // Atualiza a cada 8 segundos
  return () => clearInterval(interval);
}, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('@pietrobon:user');
    const savedAddress = localStorage.getItem('@pietrobon:address');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    if (savedAddress) setAddress(savedAddress);
  }, []);

  const handleWeightChange = (productId: number, val: string) => {
    setCustomWeights(prev => ({ ...prev, [productId]: val }));
  };

  const handleAddToCart = (product: Product) => {
    let amountToAdd = 1;
    
    if (product.isByKg) {
      const typedWeight = parseFloat(customWeights[product.id] || '1');
      amountToAdd = isNaN(typedWeight) || typedWeight <= 0 ? 1 : typedWeight;
    }

    setCart((prevCart) => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + amountToAdd } : item
        );
      }
      return [...prevCart, { ...product, quantity: amountToAdd }];
    });
  };

  const updateQuantity = (id: number, amount: number) => {
    setCart((prevCart) =>
      prevCart
        .map(item => {
          if (item.id === id) {
            const step = item.isByKg ? 0.1 : 1;
            const newQty = item.quantity + (amount * step);
            return { ...item, quantity: Math.max(0, parseFloat(newQty.toFixed(2))) };
          }
          return item;
        })
        .filter(item => item.quantity > 0)
    );
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) return;

    const emailClean = loginEmail.toLowerCase().trim();
    let detectedRole: 'client' | 'staff' | 'delivery' | 'adm' = 'client';
    let finalName = loginName || 'Cliente';

    // 1. Validação de credenciais para os perfis fixos
    if (emailClean === 'staff@pietrobon.com') {
      if (loginPassword !== 'St4ff2109') {
        setLoginError('senha incorreta. Digite novamente.');
        return;
      }
      detectedRole = 'staff';
      finalName = 'Gerente Staff';
    } else if (emailClean === 'delivery@pietrobon.com') {
      if (loginPassword !== 'DeliveryPietrobon') {
        setLoginError('senha incorreta. Digite novamente.');
        return;
      }
      detectedRole = 'delivery';
      finalName = 'Operador Delivery';
    } else if (emailClean === 'adm@pietrobon.com') {
      if (loginPassword !== 'AdmPietrobon') {
        setLoginError('senha incorreta. Digite novamente.');
        return;
      }
      detectedRole = 'adm';
      finalName = 'Administrador Geral';
    } else {
      // 2. Lógica Dinâmica para Perfis de Clientes
      const savedCredentialsRaw = localStorage.getItem('@pietrobon:credentials');
      const credentials = savedCredentialsRaw ? JSON.parse(savedCredentialsRaw) : {};

      if (credentials[emailClean]) {
        // Se o e-mail já existe, valida se a senha bate com a anterior
        if (credentials[emailClean] !== loginPassword) {
          setLoginError('senha incorreta. Digite novamente.');
          return;
        }
      } else {
        // Primeiro acesso desse e-mail: anexa/salva a senha digitada
        credentials[emailClean] = loginPassword;
        localStorage.setItem('@pietrobon:credentials', JSON.stringify(credentials));
      }
      detectedRole = 'client';
    }

    const userData = { 
      name: finalName, 
      email: emailClean, 
      role: detectedRole 
    };
    
    setUser(userData);
    localStorage.setItem('@pietrobon:user', JSON.stringify(userData));
    setLoginError('');
    setIsLoginOpen(false);
  };

  const handleNavbarLoginAction = () => {
    if (user) {
      setUser(null);
      setAddress(null);
      setSelectedCategory('todas');
      localStorage.removeItem('@pietrobon:user');
      localStorage.removeItem('@pietrobon:address');
    } else {
      setLoginEmail('');
      setLoginName('');
      setLoginPassword('');
      setLoginError('');
      setIsLoginOpen(true);
    }
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addressStreet && addressNum) {
      const fullAddress = `${addressStreet}, Nº ${addressNum} (CEP: ${addressCep})`;
      setAddress(fullAddress);
      localStorage.setItem('@pietrobon:address', fullAddress);
      setIsAddressOpen(false);
    }
  };
  const handleOpenPreview = () => {
    if (cart.length === 0) return;
    if (!checkoutPhone) {
      alert('Por favor, preencha o Telefone/WhatsApp para continuar.');
      return;
    }
    setIsPreviewOpen(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (!checkoutPhone) {
      alert("Por favor, preencha o Telefone/WhatsApp para concluir a entrega.");
      return;
    }
    
    const activeUser = user || { name: "Consumidor Teste", email: "teste@pietrobon.com", role: "client" as const };
    const activeAddress = address || "Retirada Balcão Pietrobon Supermercado";
  
    const newOrder = {
      date: new Date().toLocaleString('pt-BR'),
      timestamp: Date.now(),
      customerName: activeUser.name,
      customerEmail: activeUser.email,
      customerPhone: checkoutPhone,
      address: activeAddress,
      items: [...cart],
      total: totalPrice,
      payment: paymentMethod || 'Pix',
      note: orderNote,
      status: 'Pendente' as const
    };
    try {
      // Salva o pedido diretamente no banco de dados centralizado
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
  
      if (res.ok) {
        const savedOrder = await res.json();
        setOrders(prev => [savedOrder, ...prev]);
        setInvoiceData(savedOrder);
        setIsCartOpen(false);
        setIsReceiptOpen(true);
        setCart([]);
      } else {
        alert("Erro ao enviar o pedido ao servidor. Tente novamente.");
      }
    } catch (err) {
      console.error("Erro no checkout:", err);
      alert("Erro de conexão com o servidor de pedidos.");
    }
  };
  const updateOrderStatus = async (orderId: string, nextStatus: 'Pendente' | 'Em Rota' | 'Entregue') => {
    try {
      const res = await fetch(`${API_URL}/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
  
      if (res.ok) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
      } else {
        alert("Não foi possível atualizar o status no servidor.");
      }
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
    }
  };

  const downloadSpecificInvoiceTXT = (orderToDownload: Order) => {
    if (!orderToDownload) return;
    let txt = `========================================\n       PIETROBON SUPERMERCADO       \n========================================\nPedido nº #${orderToDownload.id}\nData: ${orderToDownload.date}\n----------------------------------------\nCLIENTE: ${orderToDownload.customerName}\nTEL: ${orderToDownload.customerPhone || 'Não informado'}\nENDEREÇO: ${orderToDownload.address}\n----------------------------------------\n`;
    orderToDownload.items.forEach(i => txt += `• ${i.name} (${i.quantity}${i.isByKg ? 'kg' : 'un'}) -> R$ ${(i.price * i.quantity).toFixed(2)}\n`);
    txt += `----------------------------------------\nPAGAMENTO: Na entrega via ${orderToDownload.payment}\nTOTAL: R$ ${orderToDownload.total.toFixed(2)}\n========================================`;
    
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const el = document.createElement('a');
    el.href = URL.createObjectURL(blob);
    el.download = `nota_fiscal_${orderToDownload.id}.txt`;
    document.body.appendChild(el);
    el.click();
    document.body.removeChild(el);
  };

  const totalItems = cart.reduce((sum, item) => sum + (item.isByKg ? 1 : item.quantity), 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const completedOrders = orders.filter(o => o.status === 'Entregue');
  const totalDeliveredCount = completedOrders.length;
  const totalDeliveredValue = completedOrders.reduce((sum, o) => sum + o.total, 0);

  const isEmployee = user && (user.role === 'staff' || user.role === 'delivery' || user.role === 'adm');

 const filteredOrders = orders.filter(order => {
  const isOlderThan48h = (Date.now() - order.timestamp) > 172800000;
  if (isOlderThan48h) return false;

  if (order.status === 'Entregue' && user?.role === 'delivery') {
    return false; 
  }

  return true;
});


const offerProducts = products.filter(p => p.isOffer && (selectedCategory === 'todas' || p.category === selectedCategory || p.category.startsWith(selectedCategory)));
const regularProducts = products.filter(p => !p.isOffer && (selectedCategory === 'todas' || p.category === selectedCategory || p.category.startsWith(selectedCategory)));

  const renderProductCard = (product: Product) => (
    <div key={product.id} className="bg-white border border-gray-200 rounded-2xl p-3 flex flex-col justify-between shadow-sm relative hover:shadow-md transition-shadow">
      {product.isOffer && (
        <span className="absolute top-2 left-2 bg-amber-400 text-orange-950 text-[8px] font-black uppercase px-1.5 py-0.5 rounded z-10 animate-pulse">
          Oferta 🔥
        </span>
      )}
      
      <div className="w-full h-32 flex items-center justify-center overflow-hidden rounded-xl bg-gray-50 my-2">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
      </div>

      <div className="space-y-1 mt-1">
        <h4 className="text-xs font-bold text-gray-800 line-clamp-2 h-8">{product.name}</h4>
        <p className="text-[10px] text-gray-400 font-medium">Preço por {product.weight}</p>
        
        {product.isByKg && (
          <div className="pt-1">
            <label className="text-[9px] font-bold text-gray-400 block mb-0.5">Peso desejado (KG):</label>
            <input 
              type="number" 
              step="0.1"
              min="0.1"
              placeholder="1.0"
              value={customWeights[product.id] || ''}
              onChange={(e) => handleWeightChange(product.id, e.target.value)}
              className="w-full text-xs p-1 border rounded bg-gray-50 font-mono text-center focus:outline-orange-500"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-sm font-black text-orange-600">R$ {product.price.toFixed(2)}</span>
          <button 
            onClick={() => handleAddToCart(product)}
            className="bg-orange-600 text-white font-black text-[11px] px-2.5 py-1 rounded-xl hover:bg-orange-700 transition-colors"
          >
            + Adicionar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans antialiased text-gray-800">
      
      <Navbar 
        cartCount={totalItems} 
        onCartClick={() => setIsCartOpen(true)} 
        onLoginClick={() => handleNavbarLoginAction()}
        onAddressClick={() => setIsAddressOpen(true)}
        onOrdersClick={() => setSelectedCategory('pedidos-pendentes')} 
        userName={user?.name || null}
        selectedAddress={address}
        userRole={user?.role || 'client'}
      />

      {isLoginOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-black text-gray-900 uppercase">Acessar Conta</h3>
              <button onClick={() => setIsLoginOpen(false)} className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1">✕</button>
            </div>
            
            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Nome Completo</label>
                <input 
                  type="text" 
                  placeholder="Seu Nome"
                  value={loginName}
                  onChange={(e) => { setLoginName(e.target.value); setLoginError(''); }}
                  className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">E-mail</label>
                <input 
                  type="email" 
                  required
                  placeholder="seu@email.com"
                  value={loginEmail}
                  onChange={(e) => { setLoginEmail(e.target.value); setLoginError(''); }}
                  className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Senha de Acesso</label>
                <input 
                  type="password" 
                  required
                  placeholder="******"
                  value={loginPassword}
                  onChange={(e) => { setLoginPassword(e.target.value); setLoginError(''); }}
                  className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500"
                />
              </div>

              {loginError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-center">
                  <p className="text-xs font-bold text-red-600">{loginError}</p>
                </div>
              )}

              <button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors shadow-sm">
                Autenticar Conta
              </button>
            </form>
          </div>
        </div>
      )}

      {isCartOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-end z-50 animate-fadeIn">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between">
            <div className="space-y-4 overflow-y-auto flex-1 pr-1">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-black text-base uppercase text-gray-900 tracking-tight">🛍️ Sua Sacola de Compras</h3>
                <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-gray-600 font-bold text-sm">Fechar ✕</button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-12 text-gray-400 space-y-2">
                  <span className="text-4xl block">🛒</span>
                  <p className="text-xs font-bold">Sua sacola está vazia</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100 gap-3">
                      <div className="w-12 h-12 rounded-lg bg-white overflow-hidden flex-shrink-0 border">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-gray-800 truncate">{item.name}</h4>
                        <p className="text-[10px] text-orange-600 font-black">R$ {item.price.toFixed(2)} / {item.weight}</p>
                      </div>
                      <div className="flex items-center gap-2 bg-white border rounded-lg p-1 font-mono text-xs font-bold">
                        <button onClick={() => updateQuantity(item.id, -1)} className="px-1 text-gray-400 hover:text-red-600">-</button>
                        <span>{item.quantity}{item.isByKg ? 'kg' : ''}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="px-1 text-gray-400 hover:text-green-600">+</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t pt-4 mt-4 space-y-4 bg-white">
                <div className="space-y-3 p-3 bg-gray-50 rounded-xl border">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Telefone / WhatsApp de Entrega</label>
                    <input
                      type="tel" required placeholder="(00) 90000-0000"
                      value={checkoutPhone} onChange={(e) => setCheckoutPhone(e.target.value)}
                      className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white focus:outline-orange-500 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Forma de Pagamento (Na Entrega)</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full text-xs p-2 border rounded-lg bg-white font-bold text-gray-700">
                      <option value="Pix">Pix (Código na Maquininha)</option>
                      <option value="Cartão de Crédito">Cartão de Crédito</option>
                      <option value="Cartão de Débito">Cartão de Débito</option>
                      <option value="Dinheiro">Dinheiro físico</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Observações do Pedido</label>
                    <textarea
                      placeholder="Ex: sem cebola, entregar após 18h, campainha não funciona..."
                      value={orderNote} onChange={(e) => setOrderNote(e.target.value)}
                      rows={3}
                      className="w-full text-xs p-2 border border-gray-200 rounded-lg bg-white focus:outline-orange-500 resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center bg-orange-50 border border-orange-100 p-3 rounded-xl">
                  <span className="text-xs font-bold text-orange-950">Subtotal do Pedido:</span>
                  <span className="text-base font-black text-orange-600 font-mono">R$ {totalPrice.toFixed(2)}</span>
                </div>

                <button
                  onClick={handleOpenPreview}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md uppercase tracking-wide"
                >
                  🚀 Revisar e Finalizar Pedido
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {isPreviewOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }} className="px-6 py-4 rounded-t-2xl">
              <h2 className="text-white font-black text-lg">📋 Revisão do Pedido</h2>
              <p className="text-white/80 text-xs mt-0.5">Confirme os detalhes antes de enviar</p>
            </div>

            <div className="px-6 py-5 space-y-4">

              {/* Itens */}
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Itens do Pedido</p>
                <div className="space-y-2">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center text-xs py-1.5 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <img src={item.image} alt="" className="w-8 h-8 rounded object-cover" />
                        <span className="font-medium text-gray-800">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-700">{item.quantity}{item.isByKg ? 'kg' : 'un'}</p>
                        <p className="text-orange-600 font-black">R$ {(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
                <span className="font-bold text-gray-800 text-sm">Total</span>
                <span className="font-black text-orange-600 text-lg">R$ {totalPrice.toFixed(2)}</span>
              </div>

              {/* Entrega */}
              <div className="bg-gray-50 rounded-xl px-4 py-3 space-y-1.5">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Dados de Entrega</p>
                <p className="text-xs text-gray-700"><span className="font-bold">Tel:</span> {checkoutPhone}</p>
                <p className="text-xs text-gray-700"><span className="font-bold">Endereço:</span> {address || 'Retirada no balcão'}</p>
                <p className="text-xs text-gray-700"><span className="font-bold">Pagamento:</span> {paymentMethod}</p>
                {orderNote && (
                  <p className="text-xs text-gray-700"><span className="font-bold">Obs:</span> {orderNote}</p>
                )}
              </div>

              {/* Botões */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setIsPreviewOpen(false)}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-bold text-xs hover:bg-gray-50 transition"
                >
                  ✏️ Alterar Pedido
                </button>
                <button
                  onClick={() => { setIsPreviewOpen(false); handleCheckout(); }}
                  className="flex-1 py-3 rounded-xl text-white font-black text-xs transition shadow-md"
                  style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
                >
                  ✅ Confirmar Pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddressOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl border border-gray-100">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-black text-gray-900 uppercase">Definir Endereço</h3>
              <button onClick={() => setIsAddressOpen(false)} className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1">✕</button>
            </div>
            <form onSubmit={handleAddressSubmit} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Rua / Av.</label>
                  <input type="text" required value={addressStreet} onChange={(e) => setAddressStreet(e.target.value)} className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Número</label>
                  <input type="text" required value={addressNum} onChange={(e) => setAddressNum(e.target.value)} className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">CEP</label>
                <input type="text" placeholder="00000-000" value={addressCep} onChange={(e) => setAddressCep(e.target.value)} className="w-full text-xs p-2 border border-gray-200 rounded-xl bg-gray-50 focus:outline-orange-500" />
              </div>
              <button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors">Confirmar Local</button>
            </form>
          </div>
        </div>
      )}

      {isReceiptOpen && invoiceData && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border flex flex-col space-y-4 max-h-[90vh]">
            <div className="text-center space-y-1 pb-2 border-b border-dashed">
              <span className="text-3xl">🎉</span>
              <h3 className="text-base font-black text-gray-900 uppercase">Pedido Confirmado!</h3>
              <p className="text-xs text-gray-400">Ele já foi enviado para a triagem operacional.</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs font-mono space-y-2 overflow-y-auto flex-1">
              <p className="font-bold text-center border-b pb-1 mb-2">CUPOM NÃO FISCAL PIETROBON</p>
              <p><strong>Pedido:</strong> #{invoiceData.id}</p>
              <p><strong>Data:</strong> {invoiceData.date}</p>
              <p className="truncate"><strong>Cliente:</strong> {invoiceData.customerName}</p>
              <p><strong>Telefone:</strong> {invoiceData.customerPhone || 'Não Informado'}</p>
              <p className="whitespace-pre-wrap leading-tight"><strong>Destino:</strong> {invoiceData.address}</p>
              <div className="border-t border-dashed my-2 pt-2 space-y-1">
                {invoiceData.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-gray-600 text-[11px]">
                    <span>{i.name} ({i.quantity}{i.isByKg ? 'kg' : 'un'})</span>
                    <span>R$ {(i.price * i.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-gray-900">
                <span>TOTAL:</span>
                <span>R$ {invoiceData.total.toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-gray-400 text-center pt-2">Pagamento à vista via {invoiceData.payment} na entrega.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button onClick={() => downloadSpecificInvoiceTXT(invoiceData)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2.5 rounded-xl transition-colors">💾 Baixar Nota.txt</button>
              <button onClick={() => setIsReceiptOpen(false)} className="bg-orange-600 hover:bg-orange-700 text-white font-black text-xs py-2.5 rounded-xl transition-colors">Fechar Janela</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
        <Carousel />

        <section aria-label="Categorias">
          <Categories activeCategory={selectedCategory} onSelectCategory={setSelectedCategory} showStaffOption={isEmployee || false} />
        </section>

        {selectedCategory === 'pedidos-pendentes' ? (
          !isEmployee ? (
            <div className="bg-white border border-gray-200 p-8 rounded-2xl shadow-sm text-center my-6 space-y-3">
              <p className="text-base font-bold text-gray-700">Acesso Restrito 🔐</p>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">
                Por favor, faça login com uma conta operacional autorizada para visualizar o monitor de pedidos do Pietrobon.
              </p>
              <button 
                onClick={() => setIsLoginOpen(true)}
                className="bg-orange-600 text-white font-bold text-xs px-4 py-2 rounded-xl hover:bg-orange-700 transition-colors"
              >
                Fazer Login Operacional
              </button>
            </div>
          ) : (
            <section className="space-y-6">
              <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-base font-black text-gray-900 uppercase tracking-tight">
                    📋 Monitor de Pedidos Operacionais
                  </h2>
                  <p className="text-xs text-gray-400">Modo de visualização ativo para: <span className="text-orange-600 font-bold uppercase">{user?.role}</span></p>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center gap-4">
                  <div className="text-center border-r border-orange-200 pr-4">
                    <span className="text-[9px] font-bold text-orange-900 uppercase block">Entregas do Dia</span>
                    <span className="text-base font-black text-orange-600 font-mono">{totalDeliveredCount}</span>
                  </div>
                  {user?.role === 'staff' || user?.role === 'adm' ? (
                    <div className="text-center">
                      <span className="text-[9px] font-bold text-orange-900 uppercase block">Valor Total do Dia</span>
                      <span className="text-base font-black text-emerald-600 font-mono">R$ {totalDeliveredValue.toFixed(2)}</span>
                    </div>
                  ) : (
                    <div className="text-[10px] font-medium text-gray-400 italic max-w-[120px] leading-tight">
                      Valores ocultados (Acesso Restrito)
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOrders.length === 0 ? (
                  <div className="col-span-1 md:col-span-2 text-center py-10 bg-white rounded-xl border border-gray-200">
                    <p className="text-gray-500 font-bold text-sm">Nenhum pedido operacional visível no momento.</p>
                  </div>
                ) : (
                  filteredOrders.map((order) => (
                    <div 
                      key={order.id} 
                      className={`bg-white rounded-xl p-4 border shadow-sm flex flex-col justify-between ${
                        order.status === 'Pendente' ? 'border-amber-200' :
                        order.status === 'Em Rota' ? 'border-blue-200' : 'border-gray-200 opacity-75'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start border-b border-gray-100 pb-2">
                          <div>
                            <span className="text-xs font-mono font-bold text-gray-900"># {order.id}</span>
                            <p className="text-[10px] text-gray-400 font-mono">{order.date}</p>
                          </div>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            order.status === 'Pendente' ? 'bg-amber-100 text-amber-900' :
                            order.status === 'Em Rota' ? 'bg-blue-100 text-blue-900' : 'bg-green-100 text-green-900'
                          }`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="text-xs space-y-1">
                          <p className="font-bold text-gray-700">Cliente: <span className="font-normal">{order.customerName}</span></p>
                          {order.customerPhone && <p className="font-bold text-gray-700">Telefone: <span className="font-normal font-mono">{order.customerPhone}</span></p>}
                          <p className="font-bold text-gray-700 leading-relaxed">📍 Destino: <span className="font-mono text-gray-500 font-normal">{order.address}</span></p>
                        </div>

                        <div className="bg-gray-50 p-2 rounded-lg border border-gray-100 text-xs font-mono space-y-1">
                          {order.items.map((i, idx) => (
                            <div key={idx} className="flex justify-between text-gray-600">
                              <span>📦 {i.name} ({i.quantity}{i.isByKg ? 'kg' : 'un'})</span>
                              <span>R$ {(i.price * i.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-2 border-t border-gray-100 flex items-center justify-between">
                        <div className="text-xs">
                          <span className="text-[9px] text-gray-400 block">Forma Pgto.</span>
                          <span className="font-bold text-gray-800">{order.payment}</span>
                        </div>

                        <div className="flex gap-2">
                          <button 
                            onClick={() => downloadSpecificInvoiceTXT(order)}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-1.5 px-3 rounded-lg transition-colors"
                          >
                            💾 Baixar Nota
                          </button>
                          
                          {order.status === 'Pendente' && (
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'Em Rota')}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-1.5 px-3 rounded-lg"
                            >
                              🛵 Despachar
                            </button>
                          )}
                          {order.status === 'Em Rota' && (
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'Entregue')}
                              className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-1.5 px-3 rounded-lg"
                            >
                              ✅ Concluir
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )
        ) : (
          <div className="space-y-8">
            {offerProducts.length > 0 && (
              <section className="space-y-4 bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
                <div className="border-b border-amber-200 pb-2 flex items-center justify-between">
                  <h3 className="text-sm font-black text-amber-900 uppercase tracking-wider flex items-center gap-2">
                    ⚡ Ofertas Imperdíveis {selectedCategory !== 'todas' ? `em ${selectedCategory}` : 'do Dia'}
                  </h3>
                  <span className="bg-amber-400 text-orange-950 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase">Economize Já</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {offerProducts.map(product => renderProductCard(product))}
                </div>
              </section>
            )}

            {regularProducts.length > 0 && (
              <section className="space-y-4">
                <div className="border-b border-gray-200 pb-2">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    {selectedCategory === 'todas' ? '📦 Todos os Produtos do Catálogo' : `🔍 Produtos em: ${selectedCategory}`}
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {regularProducts.map(product => renderProductCard(product))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}