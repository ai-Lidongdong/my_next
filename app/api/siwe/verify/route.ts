import { NextRequest, NextResponse } from 'next/server';
import { verifySiweMessage } from 'viem/siwe';
import { getSession, createSession, sessionOptions } from '@/app/lib/session';
import { isAddress, createPublicClient, http } from 'viem'; // 用于地址验证
import { localChain } from '@/app/wagmi/config';

// 辅助函数：从 SIWE 消息字符串中解析出关键字段
function parseSiweFields(message: string) {
  const fields: Record<string, string> = {};
  
  // 1. 解析地址（通常位于第二行）
  const addressMatch = message.match(/\n(0x[a-fA-F0-9]{40})\n/);
  if (addressMatch) fields.address = addressMatch[1];
  
  // 2. 解析 Domain（第一行，格式：${domain} wants you to sign in...）
  const domainMatch = message.match(/^([^\n]+) wants you to sign in/);
  if (domainMatch) fields.domain = domainMatch[1];
  
  // 3. 使用更稳健的方式解析其他键值对
  const lines = message.split('\n');
  for (const line of lines) {
    // 匹配 "Key: Value" 格式
    const match = line.match(/^([^:]+):\s*(.+)$/);
    if (match) {
      const [, key, value] = match;
      const normalizedKey = key.trim().toLowerCase().replace(/\s+/g, '-');
      fields[normalizedKey] = value.trim();
    }
  }
  return fields;
}

// Siwe登录验证
export async function POST(request: NextRequest) {
  try {
    // 1. 解析请求体、校验入参
    const { message, signature } = await request.json();
    if (!message || !signature) {
      return NextResponse.json(
        { success: false, error: '消息或签名缺失' },
        { status: 400 }
      );
    }

    // 2. 从Cookie获取会话和nonce
    const cookie = request.cookies.get('siwe-session')?.value || ''; // 之前创建 nonce 时设置的
    const session: {
      nonce: string
    } = await getSession(cookie) as any;
    console.log('从cookie解出的session', session);
    
    if (!session.nonce) {
      return NextResponse.json(
        { success: false, error: '会话无效或已过期，请重新登录' },
        { status: 401 }
      );
    }

    // 3. 解析消息中的字段
    const parsedFields = parseSiweFields(message);
    console.log('解析出的消息字段:', parsedFields);

    // 4. 准备验证参数
    const verificationParams: any = {
      message,      // 原始消息字符串
      signature,    // 签名
      nonce: session.nonce, // 使用会话中的nonce进行验证
      time: new Date(),     // 提供当前时间，用于内部过期检查
    };
    // 5. 如果解析成功，添加可选但推荐的增强验证
    if (parsedFields.domain) {
      verificationParams.domain = parsedFields.domain;
    }
    if (parsedFields.address && isAddress(parsedFields.address)) {
      verificationParams.address = parsedFields.address;
    }
    console.log('--localChain', localChain)
        // 1. 创建 Viem 公共客户端（用于验证，无需钱包）
    const client = createPublicClient({
      chain: localChain, // 使用与消息中 chainId 对应的链
      transport: http()
    });
    console.log('--verificationParams', verificationParams)

    // 6. 调用验证函数（核心修正）
    const isValid = await verifySiweMessage(client, verificationParams);
    // const isValid = true;s
    console.log('签名验证结果:', isValid);

    if (!isValid) {
      // 验证失败，提供更详细的可能原因
      let errorMsg = '签名验证失败';
      if (parsedFields['expiration-time']) {
        const expTime = new Date(parsedFields['expiration-time']);
        if (expTime < new Date()) {
          errorMsg = '登录消息已过期';
        }
      }
      return NextResponse.json(
        { success: false, error: errorMsg },
        { status: 401 }
      );
    }

    // 7. 验证通过，创建用户会话
    if (!parsedFields.address) {
      return NextResponse.json(
        { success: false, error: '无法从消息中解析地址' },
        { status: 400 }
      );
    }

    const userSession = {
      siwe: {
        address: parsedFields.address,
        chainId: parseInt(parsedFields['chain-id'] || '1'),
        issuedAt: parsedFields['issued-at'] || new Date().toISOString(),
        expirationTime: parsedFields['expiration-time'] || '',
      }
    };

    const sealedSession = await createSession(userSession);

    const response = NextResponse.json({
      success: true,
      user: userSession.siwe
    });
    console.log('-------sessionOptions.cookieName', sessionOptions)
    console.log('-------userSession', userSession)
    console.log('-------sealedSession', sealedSession)

    response.cookies.set(sessionOptions.cookieName, sealedSession, {
      httpOnly: true,
      secure: sessionOptions.cookieOptions.secure,
      sameSite: sessionOptions.cookieOptions.sameSite,
      maxAge: sessionOptions.cookieOptions.maxAge,
      path: '/',
    });

    return response;

  } catch (error: any) {
    console.error('SIWE验证过程出错:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || '服务器内部错误',
        // 开发环境下可返回stack，生产环境应移除
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      },
      { status: 500 }
    );
  }
}