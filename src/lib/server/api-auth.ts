import { NextResponse } from 'next/server';
import { db } from './db';

export async function verifyApiKey(request: Request) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid authorization header' }, { status: 401 });
  }

  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return NextResponse.json({ error: 'Token missing' }, { status: 401 });
  }

  const apiKey = await db.apiKey.findUnique({
    where: { key: token }
  });

  if (!apiKey) {
    return NextResponse.json({ error: 'Invalid API Key' }, { status: 401 });
  }

  if (!apiKey.isActive) {
    return NextResponse.json({ error: 'API Key is deactivated' }, { status: 401 });
  }

  if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
    return NextResponse.json({ error: 'API Key has expired' }, { status: 401 });
  }

  return apiKey;
}
