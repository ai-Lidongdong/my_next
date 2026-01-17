import { NextResponse } from 'next/server';
import { sessionOptions } from '@/app/lib/session';

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(sessionOptions.cookieName);
  return response;
}