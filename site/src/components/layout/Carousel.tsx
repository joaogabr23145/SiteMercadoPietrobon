'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

interface Slide {
  id: string | number;
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  bg: string;
  images: string[];
  fit_mode: 'contain' | 'cover'; // 'contain' = encarte, 'cover' = horizontal
}

const DEFAULT_SLIDES: Slide[] = [
  {
    id: 1,
    tag: "Terça & Quarta do Hortifrúti",
    title: "Fresquinho direto da horta",
    subtitle: "Frutas e verduras selecionadas com até 40% de desconto",
    cta: "Ver Ofertas",
    bg: "linear-gradient(135deg, #1a6b2e 0%, #2d9e47 60%, #3db85a 100%)",
    images: ["https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&auto=format&fit=crop&q=80"],
    fit_mode: 'cover',
  },
  {
    id: 2,
    tag: "Fim de Semana — Açougue",
    title: "Churrasco perfeito",
    subtitle: "Carnes nobres e acompanhamentos com preços imbatíveis",
    cta: "Ver Promoções",
    bg: "linear-gradient(135deg, #7a1a0e 0%, #c0341e 60%, #e04a28 100%)",
    images: ["https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80"],
    fit_mode: 'cover',
  },
  {
    id: 3,
    tag: "Padaria Artesanal Pietrobon",
    title: "Quentinho todo dia",
    subtitle: "Pão francês, bolos e salgados frescos saindo do forno",
    cta: "Conhecer Padaria",
    bg: "linear-gradient(135deg, #7a4800 0%, #c47010 60%, #e08a1a 100%)",
    images: ["https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1200&auto=format&fit=crop&q=80"],
    fit_mode: 'cover',
  },
  {
    id: 4,
    tag: "Delivery Pietrobon Ativo",
    title: "Receba em casa",
    subtitle: "Compre online e receba seus produtos com agilidade e cuidado",
    cta: "Pedir Agora",
    bg: "linear-gradient(135deg, #0a3d6b 0%, #1460aa 60%, #1a72cc 100%)",
    images: ["https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80"],
    fit_mode: 'cover',
  },
];

// ─── Extrai a cor média das bordas de uma imagem via canvas ──────────────────
// Retorna `null` se a imagem for cross-origin sem CORS
function extractEdgeColor(imgEl: HTMLImageElement): string | null {
  try {
    const W = imgEl.naturalWidth  || imgEl.width  || 1;
    const H = imgEl.naturalHeight || imgEl.height || 1;
    const sample = 40; // px amostrados em cada borda

    const canvas = document.createElement('canvas');
    canvas.width  = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(imgEl, 0, 0, W, H);

    let r = 0, g = 0, b = 0, count = 0;

    // Borda superior e inferior
    for (let x = 0; x < W; x += Math.max(1, Math.floor(W / sample))) {
      const top    = ctx.getImageData(x, 0,     1, 1).data;
      const bottom = ctx.getImageData(x, H - 1, 1, 1).data;
      r += top[0] + bottom[0];
      g += top[1] + bottom[1];
      b += top[2] + bottom[2];
      count += 2;
    }
    // Borda esquerda e direita
    for (let y = 0; y < H; y += Math.max(1, Math.floor(H / sample))) {
      const left  = ctx.getImageData(0,     y, 1, 1).data;
      const right = ctx.getImageData(W - 1, y, 1, 1).data;
      r += left[0] + right[0];
      g += left[1] + right[1];
      b += left[2] + right[2];
      count += 2;
    }

    r = Math.round(r / count);
    g = Math.round(g / count);
    b = Math.round(b / count);

    // Escurece um pouco para virar fundo (evita fundo branco puro)
    const darken = 0.75;
    r = Math.round(r * darken);
    g = Math.round(g * darken);
    b = Math.round(b * darken);

    // Gera gradiente suave da cor detectada
    return `linear-gradient(135deg, rgb(${r},${g},${b}) 0%, rgb(${Math.min(r+30,255)},${Math.min(g+30,255)},${Math.min(b+30,255)}) 100%)`;
  } catch {
    // Erro de CORS — retorna null e mantém o bg original
    return null;
  }
}

// ─── Componente de imagem que extrai a cor da borda e ajusta o fundo ─────────
function SmartImage({
  src,
  fitMode,
  onColorExtracted,
  isActive,
}: {
  src: string;
  fitMode: 'contain' | 'cover';
  onColorExtracted: (gradient: string) => void;
  isActive: boolean;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const extracted = useRef(false);

  const handleLoad = useCallback(() => {
    if (extracted.current || fitMode !== 'contain') return;
    if (!imgRef.current) return;
    const gradient = extractEdgeColor(imgRef.current);
    if (gradient) {
      extracted.current = true;
      onColorExtracted(gradient);
    }
  }, [fitMode, onColorExtracted]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt=""
      crossOrigin="anonymous"
      onLoad={handleLoad}
      style={{
        width: '100%',
        height: '100%',
        objectFit: fitMode,
        objectPosition: 'center center',
        display: 'block',
      }}
    />
  );
}

// ─── Carousel principal ───────────────────────────────────────────────────────
export default function Carousel() {
  const [slides, setSlides] = useState<Slide[]>(DEFAULT_SLIDES);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [extractedBgs, setExtractedBgs] = useState<Record<string, string>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function loadSlides() {
      const now = new Date().toISOString();
      const { data } = await supabase
        .from('carousel_slides')
        .select('*')
        .eq('is_active', true)
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .order('sort_order');

      if (data && data.length > 0) {
        setSlides(data.map(s => ({
          id: s.id,
          tag: s.tag || '',
          title: s.title || '',
          subtitle: s.subtitle || '',
          cta: s.cta || 'Ver Ofertas',
          bg: s.bg || 'linear-gradient(135deg, #ea580c, #f97316)',
          images: [s.image_url, s.image_url_2, s.image_url_3, s.image_url_4].filter(Boolean),
          fit_mode: (s.fit_mode as 'contain' | 'cover') || 'contain',
        })));
      } else {
        setSlides(DEFAULT_SLIDES);
      }
    }
    loadSlides();
  }, []);

  const goTo = (idx: number) => setCurrent((idx + slides.length) % slides.length);

  useEffect(() => {
    if (paused) return;
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [paused, slides.length]);

  const slide = slides[current];

  // Fundo: usa cor extraída automaticamente (se disponível), senão usa bg do banco
  const activeBg = extractedBgs[String(slide.id)] || slide.bg;

  // Altura: encartes (contain) recebem mais espaço
  const containerHeight = slide.fit_mode === 'contain' ? '420px' : '280px';

  return (
    <div
      className="relative rounded-2xl overflow-hidden w-full"
      style={{
        height: containerHeight,
        transition: 'height 0.4s ease, background 0.7s ease',
        background: activeBg,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Camada de fundo com transição de cor */}
      {slides.map((s, i) => {
        const bg = extractedBgs[String(s.id)] || s.bg;
        return (
          <div
            key={String(s.id) + '-bg'}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ background: bg, opacity: i === current ? 1 : 0 }}
          />
        );
      })}

      {/* Camada de imagens */}
      {slides.map((s, i) => (
        <div
          key={String(s.id) + '-imgs'}
          className="absolute inset-0 transition-opacity duration-700 flex"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          {s.images.map((img, idx) => (
            <div
              key={idx}
              className="flex-1 h-full relative flex items-center justify-center"
            >
              <SmartImage
                src={img}
                fitMode={s.fit_mode}
                isActive={i === current}
                onColorExtracted={(gradient) => {
                  setExtractedBgs(prev => ({ ...prev, [String(s.id)]: gradient }));
                }}
              />
              {idx < s.images.length - 1 && (
                <div
                  className="absolute right-0 top-0 bottom-0 w-px"
                  style={{ background: 'rgba(255,255,255,0.15)' }}
                />
              )}
            </div>
          ))}

          {/* Gradiente à esquerda apenas quando tem texto */}
          {s.title && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.25) 45%, transparent 75%)',
              }}
            />
          )}
        </div>
      ))}

      {/* Texto do slide */}
      {slide.title && (
        <div className="relative z-10 flex flex-col justify-center h-full px-8 md:px-12 max-w-xs">
          {slide.tag && (
            <span
              className="inline-block mb-3 text-white text-[10px] font-bold tracking-[2px] uppercase px-3 py-1 rounded-full border border-white/25 w-fit"
              style={{ background: 'rgba(255,255,255,0.15)' }}
            >
              {slide.tag}
            </span>
          )}
          <h2
            className="text-2xl md:text-3xl font-black text-white leading-tight mb-2"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p className="text-xs text-white/85 mb-4 leading-relaxed">{slide.subtitle}</p>
          )}
          <button className="self-start bg-white text-gray-900 font-extrabold text-sm px-5 py-2 rounded-full hover:bg-gray-100 transition-colors">
            {slide.cta} →
          </button>
        </div>
      )}

      {/* Tag + CTA flutuante para slides sem título (modo encarte puro) */}
      {!slide.title && slide.tag && (
        <div className="absolute top-4 left-4 z-10">
          <span
            className="inline-block text-white text-[10px] font-bold tracking-[2px] uppercase px-3 py-1.5 rounded-full border border-white/30"
            style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
          >
            {slide.tag}
          </span>
        </div>
      )}
      {!slide.title && slide.cta && (
        <div className="absolute bottom-12 left-4 z-10">
          <button className="bg-white text-gray-900 font-extrabold text-sm px-5 py-2 rounded-full hover:bg-gray-100 transition-colors shadow-lg">
            {slide.cta} →
          </button>
        </div>
      )}

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="h-2 rounded-full border-none cursor-pointer transition-all duration-300"
            style={{
              width: i === current ? 28 : 8,
              background: i === current ? 'white' : 'rgba(255,255,255,0.4)',
            }}
          />
        ))}
      </div>

      {/* Arrows */}
      <button
        onClick={() => goTo(current - 1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full flex items-center justify-center text-white text-xl font-bold border border-white/30 hover:bg-white/20 transition-colors"
        style={{ background: 'rgba(255,255,255,0.15)' }}
      >‹</button>
      <button
        onClick={() => goTo(current + 1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full flex items-center justify-center text-white text-xl font-bold border border-white/30 hover:bg-white/20 transition-colors"
        style={{ background: 'rgba(255,255,255,0.15)' }}
      >›</button>
    </div>
  );
}