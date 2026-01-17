// app/api/bundler/route.ts (替代方案：使用 Alchemy 公共 Bundler)
import { NextRequest, NextResponse } from 'next/server';
import { ENTRYPOINT_CONTRACT_ADDRESS } from '@/app/constants'

// const PUBLIC_BUNDLER_RPC_URL = `https://eth-sepolia.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`;
const PUBLIC_BUNDLER_RPC_URL = 'http://localhost:4337'
// console.log('-PUBLIC_BUNDLER_RPC_URL', PUBLIC_BUNDLER_RPC_URL)

export async function POST(request: NextRequest) {
  try {
    const { userOp } = await request.json();

    // 直接转发 UserOperation 到公共 Bundler 的 RPC 端点
    console.log('--userOp', userOp);
    console.log('--ENTRYPOINT_CONTRACT_ADDRESS', ENTRYPOINT_CONTRACT_ADDRESS)
    // 1. 确保使用本地 EntryPoint 地址
    const userOpWithLocalEntryPoint = {
      ...userOp,
      entryPoint: ENTRYPOINT_CONTRACT_ADDRESS,
    }

    const response = await fetch(PUBLIC_BUNDLER_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_sendUserOperation', // ERC-4337 的标准 RPC 方法
        params: [
          userOpWithLocalEntryPoint, // UserOperation 对象
          ENTRYPOINT_CONTRACT_ADDRESS // EntryPoint 合约地址
        ]
      })
    });

    const result = await response.json();
    console.log('result', result);
    
    if (result.error) {
      throw new Error(result.error.message);
    }

    // result.result 就是 userOpHash
    return NextResponse.json({
      success: true,
      userOpHash: result.result,
      message: 'UserOperation 已接收，正在由公共 Bundler 处理。'
    });

  } catch (error: any) {
    console.error('转发至公共 Bundler 失败:', error);
    return NextResponse.json({
      success: false,
      error: error.message || '处理请求失败'
    }, { status: 500 });
  }
}