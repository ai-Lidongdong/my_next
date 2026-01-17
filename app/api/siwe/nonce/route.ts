import { NextResponse } from 'next/server';
import { generateSiweNonce } from 'viem/siwe';
import { createSession } from '@/app/lib/session';

// 获取nonce
export async function GET() {
  const nonce = generateSiweNonce();
  // 创建只有nonce的临时会话
  const sessionData = { nonce };
  const sealedSession = await createSession(sessionData);
  const response = NextResponse.json({ nonce });
  response.cookies.set('siwe-session', sealedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 5, // 5分钟过期
    path: '/',
  });
  
  return response;
}