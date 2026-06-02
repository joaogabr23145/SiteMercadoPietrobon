import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

function getServiceClient() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key  = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL não encontrada. Crie o arquivo .env.local na raiz do projeto.'
    );
  }
  if (!key) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY não encontrada. ' +
      'Vá em Supabase → Project Settings → API → service_role key ' +
      'e adicione ao arquivo .env.local como: SUPABASE_SERVICE_ROLE_KEY=sua_chave_aqui'
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    const db = getServiceClient();

    if (action === 'insert_product') {
      const { data, error } = await db
        .from('products')
        .insert(payload)
        .select('id')
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ id: data.id });
    }

    if (action === 'update_product') {
      const { id, ...updates } = payload;
      const { error } = await db
        .from('products')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === 'delete_product') {
      const { id } = payload;
      const { error } = await db.from('products').delete().eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    if (action === 'get_pending') {
      const { data, error } = await db
        .from('products')
        .select(`*, categories(name, slug, parent_id)`)
        .eq('validation_status', 'pending_analysis')
        .order('created_at', { ascending: false });

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ data });
    }

    return NextResponse.json({ error: 'Ação inválida' }, { status: 400 });

  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erro interno';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}