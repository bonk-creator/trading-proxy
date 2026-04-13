import { NextRequest, NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, Prefer',
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

async function handler(req: NextRequest) {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: 'Missing env vars', SUPABASE_URL: !!SUPABASE_URL, SUPABASE_ANON_KEY: !!SUPABASE_ANON_KEY },
      { status: 500, headers: corsHeaders }
    );
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get('table') || 'dashboard_state';

  const params = new URLSearchParams();
  searchParams.forEach((value, key) => {
    if (key !== 'table') params.append(key, value);
  });

  const queryString = params.toString();
  const url = `${SUPABASE_URL}/rest/v1/${table}${queryString ? '?' + queryString : ''}`;

  const body = ['POST', 'PATCH', 'PUT'].includes(req.method)
    ? await req.text()
    : undefined;

  const response = await fetch(url, {
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Prefer': req.headers.get('Prefer') || 'return=representation',
    },
    body,
  });

  const data = await response.json().catch(() => ({}));

  return NextResponse.json(data, {
    status: response.status,
    headers: corsHeaders,
  });
}

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const PUT = handler;
export const DELETE = handler;
