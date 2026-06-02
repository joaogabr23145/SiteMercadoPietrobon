import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q');
  if (!query) return NextResponse.json({ image: '' });

  try {
    const apiKey = 'AIzaSyC94jynM5MErCp3Rd2Da4hqYZ5VS0mAsY4';
    const cx = 'c16790bf1b6284e93';
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query + ' produto supermercado')}&searchType=image&num=1&imgSize=medium&safe=active`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.items && data.items.length > 0) {
      return NextResponse.json({ image: data.items[0].link });
    }
  } catch (err) {
    console.error('Erro ao buscar imagem:', err);
  }

  return NextResponse.json({ image: '' });
}