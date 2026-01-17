import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/app/lib/session';
import type { SIWESession } from '../../index.d.ts';



export async function GET(request: NextRequest) {
  const cookie = request.cookies.get('siwe-session')?.value || '';
  const session = await getSession(cookie) as SIWESession;
  console.log('session_route_session', session);
  
  if (session.siwe) {
    return NextResponse.json({ 
      authenticated: true, 
      user: session.siwe 
    });
  }
  
  return NextResponse.json({ 
    authenticated: false 
  });
}