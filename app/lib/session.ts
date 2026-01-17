import { sealData, unsealData } from 'iron-session';

// 确保环境变量存在
if (!process.env.SESSION_PASSWORD) {
  throw new Error('SESSION_PASSWORD environment variable is not set');
}

export const sessionOptions = {
  password: process.env.SESSION_PASSWORD,
  cookieName: 'siwe-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 7, // 7天
  },
};

// TypeScript类型扩展
declare module 'iron-session' {
  interface IronSessionData {
    nonce?: string;
    siwe?: {
      address: string;
      chainId: number;
      issuedAt: string;
      expirationTime: string;
    };
  }
}

// 定义会话状态类型
interface SIWESession {
  siwe: {
    address: string;
    chainId: number;
    issuedAt: string
    expirationTime?: string
  }
}
export async function getSession(cookie: string): Promise<SIWESession | {} | unknown> {
  if (!cookie) return {};

  return await unsealData(cookie, {
    password: sessionOptions.password,
  }).catch(() => ({}));
}

export async function createSession(data: any) {
  return await sealData(data, {
    password: sessionOptions.password,
    ttl: sessionOptions.cookieOptions.maxAge,
  });
}